import { projectExport } from "./export";
import type {
    WorkspaceState,
    WorkspaceFile,
    FileHistory,
    EditorPosition,
    ExplorerEntry,
} from "../../shared/types";
import { $ } from "../../shared/dom";

export const codeWorkspace = (() => {
    const STORAGE_KEY = "web-scratch.editor.v1";
    const input = $("code-input");
    const defaults = {
        fontSize: 14,
        indentSize: 2,
        lineNumbers: true,
        advancedProperties: true,
        advancedUnits: false,
        dragAlignment: true,
        friendlyElementNames: true,
    };
    let state: WorkspaceState = {
        files: [],
        folders: [],
        activeId: null,
        settings: { ...defaults },
    };
    let selectedFolder = "";
    let folderMode = false;
    let renamedFolder: string | null = null;
    let htmlPageOnly = false;
    let creationParent = "";
    let menuTrigger: HTMLElement | null = null;
    let menuFolder = "";
    let workspaceVersion = 0;
    const expanded = new Set<string>();
    const parentOf = (path: string) =>
        path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
    const basename = (path: string) => path.split("/").pop()!;
    const join = (parent: string, name: string) =>
        parent ? `${parent}/${name}` : name;
    // Retain ancestor folders, including empty folders, in the
    // workspace model.
    function ensureFolders(path: string) {
        if (!path) return;
        ensureFolders(parentOf(path));
        if (!state.folders.includes(path)) state.folders.push(path);
        expanded.add(path);
    }
    const occupied = (
        path: string,
        excludedFile: string | null = null,
        excludedFolder: string | null = null,
    ) =>
        state.files.some(
            (file) =>
                file.id !== excludedFile &&
                file.name.toLowerCase() === path.toLowerCase(),
        ) ||
        state.folders.some(
            (folder) =>
                folder !== excludedFolder &&
                folder.toLowerCase() === path.toLowerCase(),
        );
    let storageBlocked = false;
    let renameId: string | null = null;
    let deleted: { file: WorkspaceFile; index: number } | null = null;
    let pageDeletionUndoPending = false;
    // Keep page removals in a transient stack shared with Project history.
    const pageDeletions: Array<{
        files: Array<{ file: WorkspaceFile; index: number }>;
        activeId: string | null;
    }> = [];
    let pageDeletionIndex = 0;
    let leaveOnTab = false;
    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    const histories = new Map<string | null, FileHistory>();
    const positions = new Map<string | null | undefined, EditorPosition>();
    const active = () =>
        state.files.find((file) => file.id === state.activeId);
    const id = () => crypto.randomUUID();
    let pageOrderClock = Date.now();
    const isPage = (file: WorkspaceFile) => /\.html?$/i.test(file.name);
    function nextPageOrder() {
        pageOrderClock = Math.max(Date.now(), pageOrderClock + 1);
        return pageOrderClock;
    }
    function ensurePageOrder(file: WorkspaceFile) {
        if (!isPage(file)) return;
        if (!Number.isFinite(file.pageOrder))
            file.pageOrder = Number.isFinite(file.lastAccessed)
                ? file.lastAccessed
                : nextPageOrder();
        const legacy = file as WorkspaceFile & {
            pinned?: boolean;
            pinnedAt?: number;
        };
        delete legacy.pinned;
        delete legacy.pinnedAt;
        delete file.lastAccessed;
    }
    let savingStarted: number | null = null;
    let statusTimer: ReturnType<typeof setTimeout> | undefined;
    const rotationMs = 700;
    // Keep the status text and save-feedback classes consistent.
    function showStatus(message: string) {
        $("save-status").textContent = message;
        $("save-status").classList.toggle("is-saving", message === "Saving…");
        $("save-status").classList.toggle(
            "is-saved",
            message === "Saved in this browser",
        );
    }
    const status = (message: string) => {
        clearTimeout(statusTimer);
        if (message === "Saving…") {
            if (savingStarted === null) savingStarted = performance.now();
            showStatus(message);
        } else if (
            message === "Saved in this browser" &&
            savingStarted !== null
        ) {
            const elapsed = performance.now() - savingStarted;
            const remaining =
                Math.max(1, Math.ceil(elapsed / rotationMs)) * rotationMs -
                elapsed;
            statusTimer = setTimeout(() => {
                savingStarted = null;
                showStatus(message);
            }, remaining);
        } else {
            savingStarted = null;
            showStatus(message);
        }
    };
    const validName = (name: string) =>
        name.length > 0 &&
        name.length <= 160 &&
        !/[\\:*?"<>|\u0000-\u001f]/.test(name) &&
        name
            .split("/")
            .every((part) => part.trim() && part !== "." && part !== "..");

    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const saved = JSON.parse(raw) as WorkspaceState;
            if (
                !saved ||
                !Array.isArray(saved.files) ||
                saved.files.some(
                    (file) =>
                        !file ||
                        typeof file.id !== "string" ||
                        typeof file.name !== "string" ||
                        !validName(file.name) ||
                        typeof file.content !== "string",
                ) ||
                new Set(saved.files.map((file) => file.id)).size !==
                    saved.files.length ||
                new Set(saved.files.map((file) => file.name.toLowerCase()))
                    .size !== saved.files.length
            )
                throw new Error("Invalid workspace");
            state.files = saved.files;
            state.files.forEach((file, index) => {
                if (!isPage(file)) return;
                if (!Number.isFinite(file.lastAccessed))
                    file.lastAccessed = index;
                if (!Number.isFinite(file.pageOrder))
                    file.pageOrder = file.lastAccessed;
                pageOrderClock = Math.max(
                    pageOrderClock,
                    (file.pageOrder ?? 0) + 1,
                );
                const legacy = file as WorkspaceFile & {
                    pinned?: boolean;
                    pinnedAt?: number;
                };
                delete legacy.pinned;
                delete legacy.pinnedAt;
                delete file.lastAccessed;
            });
            if (
                saved.folders !== undefined &&
                (!Array.isArray(saved.folders) ||
                    saved.folders.some(
                        (folder) =>
                            typeof folder !== "string" || !validName(folder),
                    ))
            )
                throw new Error("Invalid folders");
            for (const folder of saved.folders ?? []) ensureFolders(folder);
            for (const file of state.files) ensureFolders(parentOf(file.name));
            state.activeId = saved.files.some(
                (file) => file.id === saved.activeId,
            )
                ? saved.activeId
                : (saved.files[0]?.id ?? null);
            if (active()) ensurePageOrder(active()!);
            const prefs = saved.settings ?? {};
            state.settings = {
                fontSize: [14, 16, 18, 20].includes(prefs.fontSize)
                    ? prefs.fontSize
                    : 14,
                indentSize: [2, 4, 8].includes(prefs.indentSize)
                    ? prefs.indentSize
                    : 2,
                lineNumbers:
                    typeof prefs.lineNumbers === "boolean"
                        ? prefs.lineNumbers
                        : true,
                advancedProperties:
                    typeof prefs.advancedProperties === "boolean"
                        ? prefs.advancedProperties
                        : true,
                advancedUnits:
                    typeof prefs.advancedUnits === "boolean"
                        ? prefs.advancedUnits
                        : false,
                dragAlignment:
                    typeof prefs.dragAlignment === "boolean"
                        ? prefs.dragAlignment
                        : true,
                friendlyElementNames:
                    typeof prefs.friendlyElementNames === "boolean"
                        ? prefs.friendlyElementNames
                        : true,
            };
        }
    } catch {
        storageBlocked = true;
        status(
            "Storage unavailable or unreadable. Download files to keep your work.",
        );
    }

    const notifyWorkspace = () =>
        window.dispatchEvent(new Event("workspace-change"));

    // Persist immediately unless storage conflicts have blocked writes.

    function save() {
        notifyWorkspace();
        clearTimeout(saveTimer);
        if (storageBlocked) return false;
        status("Saving…");
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            status("Saved in this browser");
            return true;
        } catch {
            status("Could not save. Download your files to keep your work.");
            return false;
        }
    }

    // Notify the builder immediately and debounce browser-storage
    // writes.

    function scheduleSave() {
        notifyWorkspace();
        if (!storageBlocked) status("Saving…");
        clearTimeout(saveTimer);
        saveTimer = setTimeout(save, 250);
    }

    // Retain each file's selection and scroll position while switching
    // files.

    function rememberPosition() {
        if (active())
            positions.set(state.activeId, {
                start: input.selectionStart,
                end: input.selectionEnd,
                top: input.scrollTop,
                left: input.scrollLeft,
            });
    }

    // Refresh line numbers and cursor coordinates from the active
    // textarea.

    function updateMetrics() {
        const before = input.value.slice(0, input.selectionStart);
        $("cursor-position").textContent =
            `Ln ${before.split("\n").length}, Col ${before.length - before.lastIndexOf("\n")}`;
        const count = input.value.split("\n").length;
        $("line-numbers").textContent = Array.from(
            { length: count },
            (_, i) => i + 1,
        ).join("\n");
        $("line-numbers").scrollTop = input.scrollTop;
    }

    // Apply persisted editor preferences without changing file content.

    function applySettings() {
        $("code-surface").style.setProperty(
            "--editor-font-size",
            `${state.settings.fontSize}px`,
        );
        input.style.tabSize = String(state.settings.indentSize);
        $("line-numbers").hidden = !state.settings.lineNumbers;
        $("font-size").value = String(state.settings.fontSize);
        $("indent-size").value = String(state.settings.indentSize);
        $("show-line-numbers").checked = state.settings.lineNumbers;
        $("show-advanced-properties").checked =
            state.settings.advancedProperties;
        $("show-advanced-units").checked = state.settings.advancedUnits;
        $("show-drag-alignment").checked = state.settings.dragAlignment;
        $("show-friendly-element-names").checked =
            state.settings.friendlyElementNames;
    }

    // Refresh active-file UI while retaining per-file editor position.

    function render() {
        const file = active();
        renderFiles();
        $("editor-empty").hidden = !!file;
        $("code-surface").hidden = !file;
        $("active-filename").textContent = file?.name ?? "Code";
        $("active-filename").title = file?.name ?? "Code";
        $("download-file").disabled =
            !state.files.length && !state.folders.length;
        input.value = file?.content ?? "";
        input.setAttribute(
            "aria-label",
            file ? `Code editor: ${file.name}` : "Code editor",
        );
        const position = positions.get(file?.id);
        input.setSelectionRange(position?.start ?? 0, position?.end ?? 0);
        input.scrollTop = position?.top ?? 0;
        input.scrollLeft = position?.left ?? 0;
        if (file && !histories.has(file.id))
            histories.set(file.id, {
                entries: [{ content: file.content, start: 0, end: 0 }],
                index: 0,
            });
        applySettings();
        updateMetrics();
        notifyWorkspace();
    }

    // Build a fixed SVG icon; never interpolate user filenames into
    // markup.

    function folderIcon() {
        const icon = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg",
        );
        icon.setAttribute("viewBox", "0 0 24 24");
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML =
            '<path d="M3 7V5h6l2 3h10v11H3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>';
        return icon;
    }

    // Create a hover/focus rename control with an accessible file or
    // folder label.

    function renameAction(name: string, action: (event: MouseEvent) => void) {
        const button = document.createElement("button");
        button.className = "rename-action";
        button.textContent = "✎";
        button.title = "Rename";
        button.setAttribute("aria-label", `Rename ${name}`);
        button.addEventListener("click", action);
        return button;
    }

    // Create an accessible compact action for an explorer row.

    function rowAction(
        icon: string,
        label: string,
        action: (event: MouseEvent) => void,
    ) {
        const button = renameAction(label, action);
        button.textContent = icon;
        button.title = label;
        button.setAttribute("aria-label", label);
        return button;
    }
    // Keep relative HTML resource links valid when files or their
    // ancestors move.
    function relocateLinks(replace: (path: string) => string) {
        for (const history of histories.values())
            for (const entry of history.entries)
                if (entry.paired)
                    entry.paired.name = replace(entry.paired.name);
        for (const file of state.files.filter((item) =>
            /\.html?$/i.test(item.name),
        )) {
            const oldName = file.name,
                newName = replace(oldName);
            file.content = file.content.replace(
                /\b(href|src)=(['"])(.*?)\2/gi,
                (match, attr, quote, value) => {
                    if (!value || /^(?:[a-z][a-z\d+.-]*:|#|\/)/i.test(value))
                        return match;
                    try {
                        const url = new URL(
                                value,
                                "https://workspace.invalid/" + oldName,
                            ),
                            path = decodeURIComponent(url.pathname.slice(1));
                        if (!state.files.some((item) => item.name === path))
                            return match;
                        const target = replace(path).split("/"),
                            base = parentOf(newName)
                                .split("/")
                                .filter(Boolean);
                        while (
                            base.length &&
                            target.length &&
                            base[0] === target[0]
                        ) {
                            base.shift();
                            target.shift();
                        }
                        const relative = [...base.map(() => ".."), ...target]
                            .map((part) =>
                                part === ".."
                                    ? part
                                    : encodeURIComponent(part),
                            )
                            .join("/");
                        return (
                            attr +
                            "=" +
                            quote +
                            relative +
                            url.search +
                            url.hash +
                            quote
                        );
                    } catch {
                        return match;
                    }
                },
            );
            // A path rewrite is an edit, so retain it in the file's
            // undo timeline.
            const history = histories.get(file.id);
            if (
                history &&
                history.entries[history.index].content !== file.content
            ) {
                history.entries.splice(history.index + 1);
                history.entries.push({
                    content: file.content,
                    start: 0,
                    end: 0,
                });
                if (history.entries.length > 100) history.entries.shift();
                history.index = history.entries.length - 1;
            }
        }
    }
    // Validate a destination and move descendants without changing file
    // identities.
    function moveEntry(entry: ExplorerEntry, parent: string) {
        if (storageBlocked) return;
        const file = entry.id
            ? state.files.find((item) => item.id === entry.id)
            : undefined;
        const old = file?.name || entry.folder;
        if (
            !old ||
            (!file && (parent === old || parent.startsWith(old + "/")))
        )
            return;
        const next = join(parent, basename(old));
        if (next === old) return;
        const replace = (path: string) =>
            path === old || (!file && path.startsWith(old + "/"))
                ? next + path.slice(old.length)
                : path;
        const paths = [
            ...state.folders,
            ...state.files.map((item) => item.name),
        ].map(replace);
        if (
            paths.some((path: string) => !validName(path)) ||
            new Set(paths.map((path: string) => path.toLowerCase())).size !==
                paths.length
        ) {
            status(
                "Cannot move: the destination has a matching name or the path is too long.",
            );
            return;
        }
        relocateLinks(replace);
        if (file) file.name = next;
        else {
            state.folders = state.folders.map(replace);
            state.files.forEach((item) => {
                item.name = replace(item.name);
            });
        }
        const opened = [...expanded].map(replace);
        expanded.clear();
        opened.forEach((path: string) => expanded.add(path));
        selectedFolder = parent;
        if (parent) expanded.add(parent);
        render();
        save();
    }
    // Support pointer-based explorer moves with explicit root and
    // folder targets.
    function draggableRow(
        row: HTMLElement,
        entry: ExplorerEntry,
        parent: string,
    ) {
        row.dataset.dropFolder = parent;
        row.classList.add("draggable-row");
        const handle = row.querySelector("button")!;
        handle.style.touchAction = "none";
        handle.addEventListener("pointerdown", (event) => {
            if (event.button !== 0 || storageBlocked) return;
            const x = event.clientX,
                y = event.clientY;
            let moving = false,
                destination: string | null = null;
            handle.setPointerCapture(event.pointerId);
            const clear = () =>
                document
                    .querySelectorAll(".drop-target")
                    .forEach((el) => el.classList.remove("drop-target"));
            const move = (e: PointerEvent) => {
                if (!moving && Math.hypot(e.clientX - x, e.clientY - y) < 6)
                    return;
                moving = true;
                e.preventDefault();
                clear();
                const hit = document.elementFromPoint(e.clientX, e.clientY);
                const zone =
                    hit?.closest<HTMLElement>("[data-drop-folder]") ||
                    hit?.closest<HTMLElement>(".file-pane");
                destination = zone ? (zone.dataset.dropFolder ?? "") : null;
                if (zone) zone.classList.add("drop-target");
            };
            const cleanup = () => {
                handle.removeEventListener("pointermove", move);
                handle.removeEventListener("pointerup", finish);
                handle.removeEventListener("pointercancel", cancel);
                clear();
            };
            const finish = () => {
                cleanup();
                if (moving) {
                    handle.addEventListener(
                        "click",
                        (e) => {
                            e.preventDefault();
                            e.stopImmediatePropagation();
                        },
                        { once: true, capture: true },
                    );
                    if (destination !== null) moveEntry(entry, destination);
                }
            };
            const cancel = () => cleanup();
            handle.addEventListener("pointermove", move);
            handle.addEventListener("pointerup", finish);
            handle.addEventListener("pointercancel", cancel);
        });
    }
    // Rebuild the nested explorer from stored paths and expanded folder
    // state.
    function renderFiles() {
        const list = $("file-list");
        list.replaceChildren();
        $("root-folder").setAttribute("aria-pressed", String(!selectedFolder));
        $("files-empty").hidden =
            state.files.length > 0 || state.folders.length > 0;
        function branch(parent: string, container: HTMLElement) {
            for (const folder of state.folders
                .filter((path: string) => parentOf(path) === parent)
                .sort()) {
                const li = document.createElement("li");
                const row = document.createElement("div");
                row.className = "folder-row";
                const toggle = document.createElement("button");
                toggle.className = "folder-toggle";
                toggle.title = folder;
                toggle.dataset.folder = folder;
                toggle.setAttribute("aria-label", `Folder ${folder}`);
                toggle.setAttribute(
                    "aria-expanded",
                    String(expanded.has(folder)),
                );
                toggle.setAttribute(
                    "aria-pressed",
                    String(selectedFolder === folder),
                );
                const chevron = document.createElement("span");
                chevron.className = "folder-chevron";
                chevron.textContent = expanded.has(folder) ? "⌄" : "›";
                chevron.setAttribute("aria-hidden", "true");
                const label = document.createElement("span");
                label.className = "folder-name";
                label.textContent = basename(folder);
                toggle.append(chevron, folderIcon(), label);
                toggle.addEventListener("click", () => {
                    selectedFolder = folder;
                    expanded.has(folder)
                        ? expanded.delete(folder)
                        : expanded.add(folder);
                    renderFiles();
                    [
                        ...list.querySelectorAll<HTMLButtonElement>(
                            "[data-folder]",
                        ),
                    ]
                        .find((button) => button.dataset.folder === folder)
                        ?.focus();
                });
                const more = document.createElement("button");
                more.className = "folder-more";
                more.textContent = "⋯";
                more.setAttribute(
                    "aria-label",
                    `Actions for folder ${folder}`,
                );
                more.setAttribute("aria-haspopup", "menu");
                more.addEventListener("click", () =>
                    showFolderMenu(folder, more),
                );
                row.addEventListener("contextmenu", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    showFolderMenu(folder, more, event.clientX, event.clientY);
                });
                toggle.addEventListener("keydown", (event) => {
                    if (
                        event.key === "ContextMenu" ||
                        (event.shiftKey && event.key === "F10")
                    ) {
                        event.preventDefault();
                        showFolderMenu(folder, more);
                    }
                });
                row.append(
                    toggle,
                    renameAction(`folder ${folder}`, () =>
                        openFilename(null, true, folder),
                    ),
                    rowAction("⌫", `Delete folder ${folder}`, () => {
                        menuFolder = folder;
                        $("menu-delete-folder").click();
                    }),
                    more,
                );
                draggableRow(row, { folder }, folder);
                li.append(row);
                if (expanded.has(folder)) {
                    const children = document.createElement("ul");
                    children.className = "folder-children";
                    children.setAttribute(
                        "aria-label",
                        `Contents of ${folder}`,
                    );
                    children.dataset.parentFolder = folder;
                    children.dataset.dropFolder = folder;
                    branch(folder, children);
                    if (!children.children.length) {
                        const empty = document.createElement("li");
                        empty.className = "folder-empty";
                        empty.textContent = "Empty folder";
                        children.append(empty);
                    }
                    li.append(children);
                }
                container.append(li);
            }
            for (const item of state.files
                .filter((file) => parentOf(file.name) === parent)
                .sort((a, b) => a.name.localeCompare(b.name))) {
                const li = document.createElement("li");
                const button = document.createElement("button");
                button.className = "file-button";
                button.textContent = basename(item.name);
                button.title = item.name;
                button.setAttribute("aria-label", `Open file ${item.name}`);
                if (item.id === state.activeId)
                    button.setAttribute("aria-current", "true");
                button.addEventListener("click", () => {
                    rememberPosition();
                    state.activeId = item.id;
                    ensurePageOrder(item);
                    selectedFolder = parent;
                    render();
                    save();
                    input.focus();
                });
                const row = document.createElement("div");
                row.className = "file-row";
                row.append(
                    button,
                    renameAction(`file ${item.name}`, () =>
                        openFilename(item),
                    ),
                    rowAction("↓", `Export file ${item.name}`, () =>
                        exportFile(item),
                    ),
                    rowAction("⌫", `Delete file ${item.name}`, () =>
                        deleteFile(item),
                    ),
                );
                draggableRow(row, { id: item.id }, parent);
                li.append(row);
                container.append(li);
            }
        }
        branch("", list);
    }

    // Dismiss folder actions and optionally return focus to their
    // trigger.

    function hideFolderMenu(restoreFocus = false) {
        $("folder-menu").hidden = true;
        if (restoreFocus) menuTrigger?.focus();
    }
    // Capture the action target and keep the context menu inside the
    // viewport.
    function showFolderMenu(
        folder: string,
        trigger: HTMLElement,
        x?: number,
        y?: number,
    ) {
        selectedFolder = folder;
        menuFolder = folder;
        menuTrigger = trigger;
        document
            .querySelectorAll<HTMLButtonElement>("[data-folder]")
            .forEach((button) =>
                button.setAttribute(
                    "aria-pressed",
                    String(button.dataset.folder === folder),
                ),
            );
        $("root-folder").setAttribute("aria-pressed", String(!folder));
        const menu = $("folder-menu");
        $("menu-rename-folder").disabled = !folder;
        const hasChildren =
            state.folders.some((path: string) =>
                path.startsWith(folder + "/"),
            ) ||
            state.files.some(
                (file) =>
                    parentOf(file.name) === folder ||
                    file.name.startsWith(folder + "/"),
            );
        $("menu-delete-folder").disabled = !folder;
        $("menu-delete-folder").title = hasChildren
            ? "Move or delete contents first"
            : "Delete this empty folder";
        menu.hidden = false;
        const rect = trigger.getBoundingClientRect();
        menu.style.left = `${Math.max(8, Math.min(x ?? rect.left, innerWidth - menu.offsetWidth - 8))}px`;
        menu.style.top = `${Math.max(8, Math.min(y ?? rect.bottom, innerHeight - menu.offsetHeight - 8))}px`;
        $("menu-new-file").focus({ preventScroll: true });
    }
    $("root-folder").addEventListener("click", () => {
        selectedFolder = "";
        renderFiles();
    });
    $("root-folder").addEventListener("contextmenu", (event) => {
        event.preventDefault();
        event.stopPropagation();
        showFolderMenu("", $("root-folder"), event.clientX, event.clientY);
    });
    document
        .querySelector<HTMLElement>(".file-pane")!
        .addEventListener("contextmenu", (event) => {
            if ((event.target as Element).closest<HTMLElement>(".file-button"))
                return;
            const folder =
                (event.target as Element).closest<HTMLElement>(
                    "[data-parent-folder]",
                )?.dataset.parentFolder ?? selectedFolder;
            const trigger =
                [
                    ...$("file-list").querySelectorAll<HTMLButtonElement>(
                        "[data-folder]",
                    ),
                ].find((button) => button.dataset.folder === folder) ??
                $("root-folder");
            event.preventDefault();
            showFolderMenu(folder, trigger, event.clientX, event.clientY);
        });
    $("folder-menu").addEventListener("keydown", (event) => {
        const items = [
            ...$("folder-menu").querySelectorAll<HTMLButtonElement>(
                "button:not(:disabled)",
            ),
        ];
        const index = items.findIndex(
            (item) => item === document.activeElement,
        );
        if (event.key === "Escape" || event.key === "Tab") {
            hideFolderMenu(event.key === "Escape");
            return;
        }
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const next =
                event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? items.length - 1
                      : (index +
                            (event.key === "ArrowDown" ? 1 : -1) +
                            items.length) %
                        items.length;
            items[next].focus();
        }
    });
    document.addEventListener("pointerdown", (event) => {
        if (!$("folder-menu").contains(event.target as Node | null))
            hideFolderMenu();
    });
    window.addEventListener("resize", () => hideFolderMenu());
    document.addEventListener(
        "scroll",
        (event) => {
            if (!$("folder-menu").contains(event.target as Node | null))
                hideFolderMenu();
        },
        true,
    );
    $("new-folder").addEventListener("click", () => openFilename(null, true));
    $("menu-new-file").addEventListener("click", () => {
        hideFolderMenu();
        openFilename();
    });
    $("menu-new-folder").prepend(folderIcon());
    $("menu-new-folder").addEventListener("click", () => {
        hideFolderMenu();
        openFilename(null, true);
    });
    $("menu-rename-folder").addEventListener("click", () => {
        hideFolderMenu();
        openFilename(null, true, selectedFolder);
    });
    $("menu-delete-folder").addEventListener("click", () => {
        if (storageBlocked) return;
        const path = menuFolder;
        hideFolderMenu();
        if (
            !path ||
            state.folders.some((folder) => folder.startsWith(path + "/")) ||
            state.files.some((file) => file.name.startsWith(path + "/"))
        ) {
            status(
                "Only empty folders can be deleted. Move or delete their contents first.",
            );
            return;
        }
        state.folders = state.folders.filter((folder) => folder !== path);
        selectedFolder = parentOf(path);
        expanded.delete(path);
        renderFiles();
        save();
        $("root-folder").focus();
    });

    // Record a bounded content snapshot and schedule persistence.

    function recordEdit() {
        const file = active();
        if (!file) return;
        file.content = input.value;
        const history = histories.get(file.id)!;
        if (history.entries[history.index].content !== input.value) {
            pageDeletions.splice(pageDeletionIndex);
            history.entries.splice(history.index + 1);
            history.entries.push({
                content: input.value,
                start: input.selectionStart,
                end: input.selectionEnd,
            });
            if (history.entries.length > 100) history.entries.shift();
            history.index = history.entries.length - 1;
        }
        rememberPosition();
        updateMetrics();
        scheduleSave();
    }

    // Restore file history while protecting separately edited paired
    // stylesheets.

    function undo(redo = false) {
        const history = histories.get(state.activeId);
        if (!history) return;
        const next = history.index + (redo ? 1 : -1);
        if (next < 0 || next >= history.entries.length) return;
        const entry = history.entries[next],
            currentPair = history.entries[history.index].paired;
        if (entry.paired && currentPair) {
            const css = state.files.find(
                (item) => item.name === currentPair.name,
            );
            if (css && css.content !== currentPair.content) {
                status(
                    "The stylesheet was edited separately. Undo those CSS edits before undoing this visual change.",
                );
                return;
            }
        }
        history.index = next;
        if (entry.paired) {
            const css = state.files.find(
                (item) => item.name === entry.paired!.name,
            );
            if (css) css.content = entry.paired.content;
        }
        input.value = entry.content;
        input.setSelectionRange(entry.start, entry.end);
        active()!.content = entry.content;
        rememberPosition();
        updateMetrics();
        scheduleSave();
    }

    // Prepare the shared create/rename/move dialog with a captured
    // destination.

    function openFilename(
        file: WorkspaceFile | null = null,
        isFolder = false,
        folder: string | null = null,
    ) {
        if (storageBlocked) return;
        htmlPageOnly = false;
        renameId = file?.id ?? null;
        folderMode = isFolder;
        renamedFolder = folder;
        creationParent = selectedFolder;
        $("filename-title").textContent = isFolder
            ? folder
                ? "Rename folder"
                : "New folder"
            : file
              ? "Rename or move file"
              : "New file";
        $("filename-label").textContent = isFolder
            ? "Folder name"
            : "File name";
        $("filename-input").placeholder = isFolder
            ? "New folder"
            : "index.html";
        $("filename-input").value = basename(file?.name ?? folder ?? "");
        $("parent-folder").replaceChildren();
        for (const path of ["", ...state.folders.slice().sort()]) {
            if (folder && (path === folder || path.startsWith(folder + "/")))
                continue;
            const option = document.createElement("option");
            option.value = path;
            option.textContent = path || "Project root";
            $("parent-folder").append(option);
        }
        $("parent-folder").value = file
            ? parentOf(file.name)
            : folder
              ? parentOf(folder)
              : selectedFolder;
        $("parent-folder").disabled = isFolder && !folder;
        $("parent-picker").hidden = isFolder && !folder;
        $("creation-path").hidden = !(isFolder && !folder);
        $("creation-path").textContent =
            `Path: /${creationParent}${creationParent ? "/" : ""}`;
        $("filename-help").hidden = isFolder && !folder;
        $("filename-input").setAttribute(
            "aria-describedby",
            isFolder && !folder
                ? "creation-path filename-error"
                : "filename-help filename-error",
        );
        $("filename-error").textContent = "";
        $("filename-dialog").showModal();
        $("filename-input").focus();
        $("filename-input").select();
    }

    $("filename-input").addEventListener("keydown", (event) => {
        const input = $("filename-input");
        if (
            event.key !== "Tab" ||
            event.shiftKey ||
            !htmlPageOnly ||
            input.value.trim() ||
            input.placeholder !== "index.html"
        )
            return;
        event.preventDefault();
        input.value = input.placeholder;
        input.select();
    });

    $("new-file").addEventListener("click", () => openFilename());
    $("create-first-file").addEventListener("click", () => openFilename());

    $("filename-form").addEventListener("submit", (event) => {
        event.preventDefault();
        const leaf = $("filename-input").value.trim();
        if (htmlPageOnly && !/\.html?$/i.test(leaf)) {
            $("filename-error").textContent =
                "Use an .html extension for a page.";
            return;
        }
        const parent =
            folderMode && !renamedFolder
                ? creationParent
                : $("parent-folder").value;
        const name = join(parent, leaf);
        if (!validName(name) || leaf.includes("/")) {
            $("filename-error").textContent =
                "Enter a name without slashes or special characters.";
            return;
        }
        if (occupied(name, renameId, renamedFolder)) {
            $("filename-error").textContent =
                "A file or folder with this name already exists here.";
            return;
        }
        rememberPosition();
        if (folderMode) {
            if (renamedFolder) {
                const replace = (path: string) =>
                    path === renamedFolder ||
                    path.startsWith(renamedFolder + "/")
                        ? name + path.slice(renamedFolder!.length)
                        : path;
                if (
                    [
                        ...state.folders,
                        ...state.files.map((file) => file.name),
                    ].some((path: string) => replace(path).length > 160)
                ) {
                    $("filename-error").textContent =
                        "This would make a contained file path too long.";
                    return;
                }
                relocateLinks(replace);
                state.folders = state.folders.map(replace);
                state.files.forEach((file) => {
                    file.name = replace(file.name);
                });
                const opened = [...expanded].map(replace);
                expanded.clear();
                opened.forEach((path: string) => expanded.add(path));
            } else ensureFolders(name);
            selectedFolder = name;
        } else if (renameId) {
            const file = state.files.find((file) => file.id === renameId);
            if (!file) return;
            const old = file.name;
            relocateLinks((path: string) => (path === old ? name : path));
            file.name = name;
            ensurePageOrder(file);
        } else {
            const file = { id: id(), name, content: "" };
            if (/\.html?$/i.test(name) && !initializePage(file)) {
                $("filename-error").textContent =
                    "The styles path conflicts with an existing file or folder.";
                return;
            }
            ensurePageOrder(file);
            state.files.push(file);
            state.activeId = file.id;
        }
        if (!folderMode) selectedFolder = parent;
        ensureFolders(parent);
        $("filename-dialog").close();
        render();
        save();
        if (folderMode) $("new-folder").focus();
        else input.focus();
    });

    // Confirm deletion of the captured file, rather than a later
    // selection.

    function deleteFile(file: WorkspaceFile) {
        if (storageBlocked) return;
        rememberPosition();
        state.activeId = file.id;
        render();
        $("delete-description").textContent =
            `Remove ${active()!.name} from this workspace? You can undo the latest deletion until you reload.`;
        $("delete-dialog").showModal();
    }
    $("confirm-delete").addEventListener("click", () => {
        const index = state.files.findIndex(
            (file) => file.id === state.activeId,
        );
        const file = state.files[index];
        if (!file) return;
        if (isPage(file)) {
            if (!api.deletePages([file.id])) return;
            pageDeletionUndoPending = true;
            deleted = null;
            $("delete-dialog").close();
            $("undo-delete").hidden = false;
            (active() ? input : $("create-first-file")).focus();
            return;
        }
        pageDeletionUndoPending = false;
        deleted = { file: state.files[index], index };
        state.files.splice(index, 1);
        state.activeId =
            state.files[Math.min(index, state.files.length - 1)]?.id ?? null;
        $("delete-dialog").close();
        $("undo-delete").hidden = false;
        render();
        save();
        (active() ? input : $("create-first-file")).focus();
    });
    $("undo-delete").addEventListener("click", () => {
        if (pageDeletionUndoPending) {
            api.history(false);
            pageDeletionUndoPending = false;
            $("undo-delete").hidden = true;
            input.focus();
            return;
        }
        if (!deleted) return;
        if (occupied(deleted.file.name)) {
            status(
                "Rename the conflicting file before restoring the deleted file.",
            );
            return;
        }
        rememberPosition();
        ensureFolders(parentOf(deleted.file.name));
        state.files.splice(deleted.index, 0, deleted.file);
        ensurePageOrder(deleted.file);
        state.activeId = deleted.file.id;
        deleted = null;
        $("undo-delete").hidden = true;
        render();
        save();
        input.focus();
    });

    $("clear-workspace").addEventListener("click", () =>
        $("clear-dialog").showModal(),
    );
    $("confirm-clear").addEventListener("click", () => {
        if (storageBlocked) {
            $("clear-dialog").close();
            status(
                "Reload to resolve the storage issue before clearing this workspace.",
            );
            return;
        }
        clearTimeout(saveTimer);
        workspaceVersion++;
        state.files = [];
        state.folders = [];
        state.activeId = null;
        selectedFolder = "";
        deleted = null;
        pageDeletions.length = 0;
        pageDeletionIndex = 0;
        expanded.clear();
        histories.clear();
        positions.clear();
        $("undo-delete").hidden = true;
        $("file-upload").value = "";
        $("folder-upload").value = "";
        hideFolderMenu();
        $("clear-dialog").close();
        render();
        save();
        $("create-first-file").focus();
    });

    // Download one file using its basename.

    function exportFile(file: WorkspaceFile) {
        projectExport.download(
            new Blob([file.content], { type: "text/plain;charset=utf-8" }),
            basename(file.name),
        );
    }
    $("download-file").addEventListener("click", () =>
        projectExport.download(
            projectExport.zip(state.files, state.folders),
            "website.zip",
        ),
    );
    let importDestination = "";
    let importVersion = 0;
    $("import-files").addEventListener("click", () => {
        importDestination = selectedFolder;
        importVersion = workspaceVersion;
        $("import-destination").textContent =
            `Into: /${importDestination}${importDestination ? "/" : ""}`;
        const supported = "webkitdirectory" in $("folder-upload");
        $("choose-folder").disabled = !supported;
        $("folder-import-unavailable").hidden = supported;
        $("import-dialog").showModal();
    });
    for (const [button, picker] of [
        ["choose-files", "file-upload"],
        ["choose-folder", "folder-upload"],
    ] as const) {
        $(button).addEventListener("click", () => {
            $("import-dialog").close();
            $(picker).value = "";
            $(picker).click();
        });
        $(picker).addEventListener("change", (event) => {
            const sources = [...($(picker).files ?? [])];
            $(picker).value = "";
            if (sources.length)
                importSources(
                    sources,
                    picker === "folder-upload",
                    importDestination,
                    importVersion,
                );
        });
    }

    // Validate text imports and ignore results invalidated by clearing
    // the workspace.

    async function importSources(
        sources: File[],
        isFolder: boolean,
        destination: string,
        version: number,
    ) {
        const skipped = [];
        let imported = 0;
        rememberPosition();
        // Never create a directory over a file or a differently cased
        // existing folder.
        const conflicts = (name: string) => {
            if (occupied(name)) return true;
            for (
                let parent = parentOf(name);
                parent;
                parent = parentOf(parent)
            ) {
                if (
                    state.files.some(
                        (file) =>
                            file.name.toLowerCase() === parent.toLowerCase(),
                    ) ||
                    state.folders.some(
                        (folder) =>
                            folder.toLowerCase() === parent.toLowerCase() &&
                            folder !== parent,
                    )
                )
                    return true;
            }
            return false;
        };
        for (const source of sources) {
            if (version !== workspaceVersion) return;
            const relative = isFolder
                ? source.webkitRelativePath
                : source.name;
            const name = join(destination, relative);
            if (
                !relative ||
                source.size > 1024 * 1024 ||
                !validName(name) ||
                conflicts(name)
            ) {
                skipped.push(relative || source.name);
                continue;
            }
            try {
                const content = new TextDecoder("utf-8", {
                    fatal: true,
                }).decode(await source.arrayBuffer());
                if (version !== workspaceVersion) return;
                if (content.includes("\0")) throw new Error("Binary file");
                if (conflicts(name)) {
                    skipped.push(relative);
                    continue;
                }
                ensureFolders(parentOf(name));
                const file = {
                    id: id(),
                    name,
                    content: content.replace(/\r\n?/g, "\n"),
                };
                ensurePageOrder(file);
                state.files.push(file);
                state.activeId = file.id;
                imported++;
            } catch {
                skipped.push(relative);
            }
        }
        if (version !== workspaceVersion) return;
        render();
        const saved = imported ? save() : false;
        if (skipped.length)
            status(
                `${imported} file(s) imported${imported && !saved ? " (not saved)" : ""}. Skipped duplicate, conflicting, invalid, non-UTF-8 or >1 MiB files: ${skipped.slice(0, 5).join(", ")}${skipped.length > 5 ? ` and ${skipped.length - 5} more` : ""}`,
            );
    }

    $("editor-settings").addEventListener("click", () =>
        $("settings-dialog").showModal(),
    );
    $("navbar-settings").addEventListener("click", () =>
        $("settings-dialog").showModal(),
    );
    document
        .querySelectorAll("[data-close-dialog]")
        .forEach((button) =>
            button.addEventListener("click", () =>
                button.closest("dialog")!.close(),
            ),
        );
    for (const name of [
        "font-size",
        "indent-size",
        "show-line-numbers",
        "show-advanced-properties",
        "show-advanced-units",
        "show-drag-alignment",
        "show-friendly-element-names",
    ]) {
        $(name).addEventListener("change", () => {
            state.settings = {
                ...state.settings,
                fontSize: Number($("font-size").value),
                indentSize: Number($("indent-size").value),
                lineNumbers: $("show-line-numbers").checked,
                advancedProperties: $("show-advanced-properties").checked,
                advancedUnits: $("show-advanced-units").checked,
                dragAlignment: $("show-drag-alignment").checked,
                friendlyElementNames: $("show-friendly-element-names").checked,
            };
            applySettings();
            save();
            window.dispatchEvent(new Event("property-settings-change"));
        });
    }

    input.addEventListener("input", (event) => {
        if (!event.isComposing) recordEdit();
    });
    input.addEventListener("compositionend", recordEdit);
    input.addEventListener("scroll", () => {
        $("line-numbers").scrollTop = input.scrollTop;
    });
    input.addEventListener("click", updateMetrics);
    input.addEventListener("keyup", updateMetrics);
    input.addEventListener("blur", () => {
        leaveOnTab = false;
        rememberPosition();
        save();
    });
    input.addEventListener("keydown", (event) => {
        if (event.isComposing) return;
        const modifier = event.ctrlKey || event.metaKey;
        if (modifier && ["z", "y"].includes(event.key.toLowerCase())) {
            event.preventDefault();
            undo(event.key.toLowerCase() === "y" || event.shiftKey);
            return;
        }
        if (event.key === "Escape") {
            leaveOnTab = true;
            return;
        }
        if (event.key === "Tab" && leaveOnTab) {
            leaveOnTab = false;
            return;
        }
        leaveOnTab = false;
        if (event.key === "Tab" && !modifier) {
            event.preventDefault();
            const start = input.selectionStart;
            const end = input.selectionEnd;
            const spaces = " ".repeat(state.settings.indentSize);
            if (start !== end || event.shiftKey) {
                const lineStart =
                    start === 0
                        ? 0
                        : input.value.lastIndexOf("\n", start - 1) + 1;
                const block = input.value.slice(lineStart, end);
                const lines = block.split("\n");
                // A selection ending at the next line's start must not
                // indent that line.
                const tail = block.endsWith("\n") ? lines.pop() : null;
                const changed = lines.map((line) =>
                    event.shiftKey
                        ? line.replace(
                              new RegExp(
                                  `^( {1,${state.settings.indentSize}}|\\t)`,
                              ),
                              "",
                          )
                        : spaces + line,
                );
                let replacement =
                    changed.join("\n") + (tail !== null ? "\n" : "");
                const firstDelta = changed[0].length - lines[0].length;
                input.setRangeText(replacement, lineStart, end, "preserve");
                input.setSelectionRange(
                    Math.max(lineStart, start + firstDelta),
                    Math.max(
                        lineStart,
                        end + replacement.length - block.length,
                    ),
                );
            } else input.setRangeText(spaces, start, end, "end");
            recordEdit();
        } else if (event.key === "Enter" && !modifier) {
            event.preventDefault();
            const start = input.selectionStart;
            const line = input.value.slice(
                start === 0 ? 0 : input.value.lastIndexOf("\n", start - 1) + 1,
                start,
            );
            const indentation =
                line.match(/^[\t ]*/)![0] +
                (/[{[(]\s*$/.test(line)
                    ? " ".repeat(state.settings.indentSize)
                    : "");
            input.setRangeText(
                "\n" + indentation,
                start,
                input.selectionEnd,
                "end",
            );
            recordEdit();
        }
    });
    document.addEventListener("keydown", (event) => {
        if (
            !$("code-view").hidden &&
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "s"
        ) {
            event.preventDefault();
            save();
        }
    });
    window.addEventListener("pagehide", save);
    window.addEventListener("storage", (event) => {
        if (
            event.key === STORAGE_KEY &&
            event.newValue !== JSON.stringify(state)
        ) {
            clearTimeout(saveTimer);
            storageBlocked = true;
            status(
                "Workspace changed in another tab. Download unsaved work, then reload.",
            );
            notifyWorkspace();
        }
    });
    // Derive the sibling styles/<page>-style.css path for an HTML page.
    function pageStyleName(name: string) {
        return join(
            join(parentOf(name), "styles"),
            basename(name).replace(/\.html?$/i, "") + "-style.css",
        );
    }
    // Resolve a page's local stylesheet links against its workspace path.
    function referencesStyle(page: WorkspaceFile, styleName: string) {
        const doc = new DOMParser().parseFromString(page.content, "text/html");
        return [
            ...doc.querySelectorAll<HTMLLinkElement>(
                'link[rel~="stylesheet"][href]',
            ),
        ].some((link) => {
            try {
                const resolved = new URL(
                    link.getAttribute("href") || "",
                    `https://workspace.invalid/${page.name}`,
                );
                return (
                    resolved.origin === "https://workspace.invalid" &&
                    decodeURIComponent(resolved.pathname.slice(1)) ===
                        styleName
                );
            } catch {
                return false;
            }
        });
    }
    // Create a linked page stylesheet without overwriting existing
    // workspace entries.
    function initializePage(file: WorkspaceFile) {
        const cssName = pageStyleName(file.name),
            folder = parentOf(cssName);
        if (
            state.files.some(
                (item) => item.name.toLowerCase() === folder.toLowerCase(),
            ) ||
            state.folders.some(
                (path: string) =>
                    (path.toLowerCase() === folder.toLowerCase() &&
                        path !== folder) ||
                    path.toLowerCase() === cssName.toLowerCase(),
            )
        )
            return false;
        if (!state.files.some((item) => item.name === cssName)) {
            if (occupied(cssName)) return false;
            state.files.push({
                id: id(),
                name: cssName,
                content: "/* Page styles */\n",
            });
        }
        ensureFolders(folder);
        const href = "styles/" + encodeURIComponent(basename(cssName));
        file.content =
            '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>My page</title>\n    <link rel="stylesheet" href="' +
            href +
            '">\n  </head>\n  <body>\n  </body>\n</html>\n';
        return true;
    }
    const api = {
        snapshot: () => ({
            files: state.files.map((file) => ({ ...file })),
            activeId: state.activeId,
            settings: { ...state.settings },
            indentSize: state.settings.indentSize,
            blocked: storageBlocked,
        }),
        historyState(fileId: string | null) {
            const history = histories.get(fileId);
            return {
                undo:
                    pageDeletionIndex > 0 || (!!history && history.index > 0),
                redo:
                    pageDeletionIndex < pageDeletions.length ||
                    (!!history && history.index < history.entries.length - 1),
            };
        },
        select(fileId: string) {
            if (!state.files.some((file) => file.id === fileId)) return;
            rememberPosition();
            state.activeId = fileId;
            ensurePageOrder(active()!);
            selectedFolder = parentOf(active()!.name);
            render();
            save();
        },
        reorderPage(fileId: string, targetId: string, before: boolean) {
            if (storageBlocked || fileId === targetId) return false;
            const source = state.files.find((file) => file.id === fileId);
            const target = state.files.find((file) => file.id === targetId);
            if (!source || !target || !isPage(source) || !isPage(target))
                return false;
            const ordered = state.files
                .filter((file) => isPage(file))
                .sort(
                    (first, second) =>
                        (second.pageOrder ?? 0) - (first.pageOrder ?? 0),
                );
            const sourceIndex = ordered.indexOf(source);
            ordered.splice(sourceIndex, 1);
            const targetIndex = ordered.indexOf(target);
            ordered.splice(targetIndex + (before ? 0 : 1), 0, source);
            ordered.forEach((file, index) => {
                file.pageOrder = ordered.length - index;
            });
            render();
            save();
            return true;
        },
        update(fileId: string, content: string, expected: string) {
            const file = state.files.find((item) => item.id === fileId);
            if (storageBlocked || !file || file.content !== expected)
                return false;
            if (state.activeId !== fileId) this.select(fileId);
            input.value = content;
            recordEdit();
            render();
            return true;
        },
        history(redo = false) {
            if (storageBlocked) return;
            // Restore page removals before falling back to file-content
            // history so the Delete shortcut can reverse tab actions.
            if (!redo && pageDeletionIndex > 0) {
                const action = pageDeletions[--pageDeletionIndex];
                if (action.files.every(({ file }) => !occupied(file.name))) {
                    for (const item of action.files) {
                        ensureFolders(parentOf(item.file.name));
                        state.files.splice(
                            Math.min(item.index, state.files.length),
                            0,
                            item.file,
                        );
                        ensurePageOrder(item.file);
                    }
                    state.activeId = action.activeId;
                    deleted = null;
                    render();
                    save();
                } else {
                    pageDeletionIndex++;
                    status("Rename conflicting files before restoring pages.");
                    return;
                }
                return;
            }
            if (redo && pageDeletionIndex < pageDeletions.length) {
                const action = pageDeletions[pageDeletionIndex++];
                const indexes = action.files
                    .map(({ file }) =>
                        state.files.findIndex((item) => item.id === file.id),
                    )
                    .filter((index) => index >= 0);
                if (indexes.length) {
                    const firstIndex = Math.min(...indexes);
                    const ids = new Set(
                        action.files.map(({ file }) => file.id),
                    );
                    state.files = state.files.filter(
                        (file) => !ids.has(file.id),
                    );
                    state.activeId =
                        state.files[
                            Math.min(firstIndex, state.files.length - 1)
                        ]?.id ?? null;
                    render();
                    save();
                }
                return;
            }
            undo(redo);
        },
        deletePages(fileIds: string[]) {
            if (storageBlocked) return false;
            const ids = new Set(fileIds);
            const pages = state.files
                .map((file, index) => ({ file, index }))
                .filter(
                    ({ file }) =>
                        ids.has(file.id) && /\.html?$/i.test(file.name),
                );
            if (!pages.length) return false;
            const deletedPageIds = new Set(pages.map(({ file }) => file.id));
            const styleNames = new Set(
                pages.map(({ file }) => pageStyleName(file.name)),
            );
            const styles = state.files
                .map((file, index) => ({ file, index }))
                .filter(
                    ({ file }) =>
                        styleNames.has(file.name) &&
                        !state.files.some(
                            (page) =>
                                isPage(page) &&
                                !deletedPageIds.has(page.id) &&
                                referencesStyle(page, file.name),
                        ),
                );
            const files = [...pages, ...styles].sort(
                (first, second) => first.index - second.index,
            );
            rememberPosition();
            pageDeletions.splice(pageDeletionIndex);
            pageDeletions.push({
                files: files.map(({ file, index }) => ({
                    file: { ...file },
                    index,
                })),
                activeId: state.activeId,
            });
            pageDeletionIndex++;
            const fileIdsToDelete = new Set(files.map(({ file }) => file.id));
            const firstIndex = files[0].index;
            state.files = state.files.filter(
                (file) => !fileIdsToDelete.has(file.id),
            );
            state.activeId =
                state.files[Math.min(firstIndex, state.files.length - 1)]
                    ?.id ?? null;
            deleted = null;
            render();
            save();
            return true;
        },
        pageStyleName,
        newPage() {
            selectedFolder = "";
            openFilename();
            htmlPageOnly = true;
            $("filename-input").placeholder = "index.html";
            $("filename-title").textContent = "New HTML page";
        },
        updatePage(
            fileId: string,
            content: string,
            expected: string,
            cssName: string,
            cssContent: string,
            expectedCSS: string,
        ) {
            const file = state.files.find((item) => item.id === fileId),
                css = state.files.find((item) => item.name === cssName);
            if (
                storageBlocked ||
                !file ||
                file.content !== expected ||
                (css?.content ?? "") !== expectedCSS ||
                (!css && occupied(cssName))
            )
                return false;
            const folder = parentOf(cssName);
            if (
                state.files.some(
                    (item) => item.name.toLowerCase() === folder.toLowerCase(),
                )
            )
                return false;
            if (state.activeId !== fileId) this.select(fileId);
            const history = histories.get(fileId)!;
            history.entries[history.index].paired = {
                name: cssName,
                content: css?.content ?? "",
            };
            if (css) css.content = cssContent;
            else {
                ensureFolders(folder);
                state.files.push({
                    id: id(),
                    name: cssName,
                    content: cssContent,
                });
            }
            const sameHTML = file.content === content;
            input.value = content;
            recordEdit();
            if (sameHTML && cssContent !== expectedCSS) {
                history.entries.splice(history.index + 1);
                history.entries.push({
                    content,
                    start: input.selectionStart,
                    end: input.selectionEnd,
                });
                if (history.entries.length > 100) history.entries.shift();
                history.index = history.entries.length - 1;
            }
            history.entries[history.index].paired = {
                name: cssName,
                content: cssContent,
            };
            render();
            save();
            return true;
        },
    };
    render();
    return api;
})();
