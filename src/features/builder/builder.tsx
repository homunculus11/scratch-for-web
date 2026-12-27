import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { createWorkspace } from "../code-editor/editor";
import { propertyHelp } from "./property-help";
import type {
    WorkspaceFile,
    PropertyControl,
    PropertyType,
} from "../../shared/types";
import { $ } from "../../shared/dom";

export function initializeBuilder(
    workspace: ReturnType<typeof createWorkspace>,
) {
    const pageTabsRoot = createRoot($("project-pages"));
    for (const key of ["text", "href"]) {
        const control = $("project-" + key);
        propertyHelp.attach(
            document.querySelector<HTMLLabelElement>(
                'label[for="' + control.id + '"]',
            )!,
            control,
            key,
        );
    }
    let fileId: string | null = null,
        source = "",
        model: Document | null = null,
        elements: HTMLElement[] = [],
        selected = -1,
        pageSelected = false,
        replacementImage: HTMLImageElement | null = null,
        replacementMedia: HTMLMediaElement | null = null,
        advancedPropertiesOpen = false;
    let preview = false,
        propertiesOpen = false,
        propertiesCollapsed = false,
        signature = "",
        queued = false,
        writing = false;
    let draggingPageId: string | null = null;
    let cssName = "",
        cssSource = "",
        cssDraft = "";
    const frame = $("project-frame");
    const friendlyElementNames: Record<string, string> = {
        div: "Container",
        p: "Text",
        a: "Link",
        button: "Button",
        img: "Image",
        audio: "Audio",
        video: "Video",
        section: "Section",
        header: "Header",
        footer: "Footer",
        nav: "Navigation",
        main: "Main content",
        article: "Article",
        h1: "Heading",
        h2: "Heading",
        h3: "Heading",
        h4: "Heading",
        h5: "Heading",
        h6: "Heading",
        ul: "List",
        ol: "Numbered list",
        li: "List item",
        span: "Inline text",
    };
    function elementName(el: HTMLElement): string {
        if (!workspace.snapshot().settings.friendlyElementNames)
            return `<${el.localName}>`;
        return friendlyElementNames[el.localName] ?? `<${el.localName}>`;
    }
    function refreshPaletteNames() {
        const useFriendlyNames =
            workspace.snapshot().settings.friendlyElementNames;
        document
            .querySelectorAll<HTMLButtonElement>("[data-add-tag]")
            .forEach((button) => {
                const tag = button.dataset.addTag!;
                button.textContent = useFriendlyNames
                    ? `+ ${friendlyElementNames[tag] ?? `<${tag}>`}`
                    : `+ <${tag}>`;
            });
    }
    const viewportWidth = $("canvas-width");
    const viewportHeight = $("canvas-height");
    function applyCanvasSize() {
        if (preview) {
            frame.style.removeProperty("width");
            frame.style.removeProperty("height");
            frame.style.removeProperty("min-height");
            frame.style.flex = "1";
            return;
        }
        const width = Number.parseInt(viewportWidth.value, 10);
        const height = Number.parseInt(viewportHeight.value, 10);
        const customWidth =
            viewportWidth.value !== "" && Number.isFinite(width) && width > 0;
        const customHeight =
            viewportHeight.value !== "" &&
            Number.isFinite(height) &&
            height > 0;
        frame.style.width = customWidth ? `${width}px` : "100%";
        frame.style.height = customHeight ? `${height}px` : "";
        frame.style.minHeight = customHeight ? "0" : "";
        frame.style.flex = customHeight ? "none" : "1 0 auto";
    }
    viewportWidth.addEventListener("input", applyCanvasSize);
    viewportHeight.addEventListener("input", applyCanvasSize);
    applyCanvasSize();
    const message = (text: string) => {
        $("project-status").textContent = text;
    };
    function openImagePicker(image: HTMLImageElement) {
        replacementImage = image;
        const picker = $("image-upload");
        picker.value = "";
        try {
            if (typeof picker.showPicker === "function") picker.showPicker();
            else picker.click();
        } catch {
            // showPicker may be unavailable in embedded browsers; click is
            // still valid here because this runs directly from a user action.
            picker.click();
        }
    }
    function openMediaPicker(media: HTMLMediaElement) {
        replacementMedia = media;
        const picker = $("media-upload");
        picker.value = "";
        picker.accept = media.localName === "audio" ? "audio/*" : "video/*";
        try {
            if (typeof picker.showPicker === "function") picker.showPicker();
            else picker.click();
        } catch {
            picker.click();
        }
    }
    // Show each page scroll control only while more tabs remain that way.
    function updatePageScrollControls(revealActive = false) {
        const pages = $("project-pages");
        const previous = $("project-pages-left");
        const next = $("project-pages-right");
        const overflowing = pages.scrollWidth > pages.clientWidth + 1;
        if (revealActive && overflowing) {
            const active = pages.querySelector<HTMLElement>(
                '[role="tab"][aria-selected="true"]',
            );
            if (active) {
                const strip = pages.getBoundingClientRect();
                const tab = active.getBoundingClientRect();
                let target = pages.scrollLeft;
                if (tab.left < strip.left) target -= strip.left - tab.left;
                else if (tab.right > strip.right)
                    target += tab.right - strip.right;
                if (target !== pages.scrollLeft) {
                    pages.style.scrollBehavior = "auto";
                    pages.scrollLeft = target;
                    pages.style.removeProperty("scroll-behavior");
                }
            }
        }
        if (pages.scrollWidth <= pages.clientWidth + 1) {
            previous.hidden = true;
            next.hidden = true;
        } else {
            previous.hidden = pages.scrollLeft <= 1;
            next.hidden =
                pages.scrollLeft + pages.clientWidth >= pages.scrollWidth - 1;
        }
    }
    $("project-pages-left").addEventListener("click", () => {
        const pages = $("project-pages");
        pages.scrollBy({ left: -pages.clientWidth * 0.8 });
    });
    $("project-pages-right").addEventListener("click", () => {
        const pages = $("project-pages");
        pages.scrollBy({ left: pages.clientWidth * 0.8 });
    });
    $("project-pages").addEventListener("scroll", () =>
        updatePageScrollControls(),
    );
    const excluded = new Set([
        "SCRIPT",
        "STYLE",
        "LINK",
        "META",
        "TITLE",
        "BASE",
        "NOSCRIPT",
        "TEMPLATE",
    ]);
    const voids = new Set([
        "AREA",
        "BASE",
        "BR",
        "COL",
        "EMBED",
        "HR",
        "IMG",
        "INPUT",
        "LINK",
        "META",
        "PARAM",
        "SOURCE",
        "TRACK",
        "WBR",
    ]);
    const containers = new Set([
        "BODY",
        "DIV",
        "SECTION",
        "MAIN",
        "ARTICLE",
        "ASIDE",
        "HEADER",
        "FOOTER",
        "NAV",
        "LI",
        "TD",
        "TH",
        "FORM",
        "FIGURE",
        "BLOCKQUOTE",
    ]);
    const editable = (el: Element | null) => el && !excluded.has(el.tagName);
    const safeLink = (href: string) => {
        try {
            return (
                !/[\u0000-\u0020]/.test(href) &&
                ["http:", "https:", "mailto:", "tel:"].includes(
                    new URL(href || "#", "https://workspace.invalid/")
                        .protocol,
                )
            );
        } catch {
            return false;
        }
    };
    // Coalesce workspace notifications into one refresh.
    function schedule() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            refresh();
        });
    }
    // Rebuild the selected HTML model only when its workspace sources
    // change.
    function refresh(force = false) {
        if (writing) return;
        const state = workspace.snapshot();
        const htmlFiles = state.files
            .filter((file) => /\.html?$/i.test(file.name))
            .sort((first, second) => {
                return (second.pageOrder ?? 0) - (first.pageOrder ?? 0);
            });
        const active = htmlFiles.find((file) => file.id === state.activeId);
        if (active) fileId = active.id;
        if (!htmlFiles.some((file) => file.id === fileId))
            fileId =
                htmlFiles.find(
                    (file) => file.name.toLowerCase() === "index.html",
                )?.id ||
                htmlFiles[0]?.id ||
                null;
        const pageTabs = $("project-pages");
        const previousScrollLeft = pageTabs.scrollLeft;
        flushSync(() =>
            pageTabsRoot.render(
                htmlFiles.map((file) => (
                    <div
                        key={file.id}
                        className="project-page-entry"
                        role="group"
                        aria-label={file.name}
                        data-active={file.id === fileId}
                        onDragOver={(event) => {
                            const entry = event.currentTarget;
                            if (!draggingPageId || draggingPageId === file.id)
                                return;
                            const dragged = workspace
                                .snapshot()
                                .files.find(
                                    (item) => item.id === draggingPageId,
                                );
                            if (!dragged) return;
                            event.preventDefault();
                            if (event.dataTransfer)
                                event.dataTransfer.dropEffect = "move";
                            entry.dataset.dropPosition =
                                event.clientX <
                                entry.getBoundingClientRect().left +
                                    entry.getBoundingClientRect().width / 2
                                    ? "before"
                                    : "after";
                        }}
                        onDragLeave={(event) => {
                            const entry = event.currentTarget;
                            if (
                                !entry.contains(
                                    event.relatedTarget as Node | null,
                                )
                            )
                                delete entry.dataset.dropPosition;
                        }}
                        onDrop={(event) => {
                            const entry = event.currentTarget;
                            if (!draggingPageId || draggingPageId === file.id)
                                return;
                            const dragged = workspace
                                .snapshot()
                                .files.find(
                                    (item) => item.id === draggingPageId,
                                );
                            if (!dragged) return;
                            event.preventDefault();
                            const position =
                                entry.dataset.dropPosition ??
                                (event.clientX <
                                entry.getBoundingClientRect().left +
                                    entry.getBoundingClientRect().width / 2
                                    ? "before"
                                    : "after");
                            const sourceId = draggingPageId;
                            draggingPageId = null;
                            pageTabs
                                .querySelectorAll<HTMLElement>(
                                    ".project-page-entry",
                                )
                                .forEach((item) => {
                                    delete item.dataset.dragging;
                                    delete item.dataset.dropPosition;
                                });
                            workspace.reorderPage(
                                sourceId,
                                file.id,
                                position === "before",
                            );
                        }}
                    >
                        <button
                            type="button"
                            className="project-page-tab"
                            draggable
                            data-file-id={file.id}
                            role="tab"
                            aria-selected={file.id === fileId}
                            tabIndex={file.id === fileId ? 0 : -1}
                            title={file.name}
                            aria-label={file.name}
                            onClick={() => {
                                if (fileId === file.id) return;
                                fileId = file.id;
                                selected = -1;
                                pageSelected = false;
                                workspace.select(file.id);
                                refresh(true);
                            }}
                            onDragStart={(event) => {
                                const entry =
                                    event.currentTarget.parentElement!;
                                if (state.blocked) {
                                    event.preventDefault();
                                    return;
                                }
                                draggingPageId = file.id;
                                event.dataTransfer?.setData(
                                    "text/plain",
                                    file.id,
                                );
                                if (event.dataTransfer)
                                    event.dataTransfer.effectAllowed = "move";
                                entry.dataset.dragging = "true";
                            }}
                            onDragEnd={() => {
                                draggingPageId = null;
                                pageTabs
                                    .querySelectorAll<HTMLElement>(
                                        ".project-page-entry",
                                    )
                                    .forEach((item) => {
                                        delete item.dataset.dragging;
                                        delete item.dataset.dropPosition;
                                    });
                            }}
                            onKeyDown={(event) => {
                                if (
                                    event.key === "Delete" &&
                                    !event.repeat &&
                                    !event.ctrlKey &&
                                    !event.metaKey &&
                                    !event.altKey
                                ) {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    workspace.deletePages([file.id]);
                                    requestAnimationFrame(() => {
                                        const activeTab =
                                            pageTabs.querySelector<HTMLElement>(
                                                '[role="tab"][aria-selected="true"]',
                                            );
                                        (
                                            activeTab || $("project-new-page")
                                        ).focus();
                                    });
                                    return;
                                }
                                const tabs = [
                                    ...pageTabs.querySelectorAll<HTMLButtonElement>(
                                        '[role="tab"]',
                                    ),
                                ];
                                const index = tabs.indexOf(
                                    event.currentTarget,
                                );
                                const next =
                                    event.key === "ArrowRight"
                                        ? (index + 1) % tabs.length
                                        : event.key === "ArrowLeft"
                                          ? (index - 1 + tabs.length) %
                                            tabs.length
                                          : event.key === "Home"
                                            ? 0
                                            : event.key === "End"
                                              ? tabs.length - 1
                                              : -1;
                                if (next < 0) return;
                                event.preventDefault();
                                tabs[next].focus();
                                tabs[next].click();
                            }}
                        >
                            {file.name.split("/").pop() || file.name}
                        </button>
                    </div>
                )),
            ),
        );
        pageTabs.scrollLeft = previousScrollLeft;
        updatePageScrollControls(true);
        $("project-new-page").disabled = state.blocked;
        $("project-empty").hidden = !!fileId;
        $("project-layout").hidden = !fileId;
        document
            .querySelectorAll<HTMLButtonElement>("[data-add-tag]")
            .forEach((el) => {
                el.disabled = !fileId || state.blocked;
            });
        $("add-image").disabled = !fileId || state.blocked;
        const file = state.files.find((item) => item.id === fileId);
        const next = JSON.stringify([
            file,
            state.files.filter((item) => /\.css$/i.test(item.name)),
            state.blocked,
        ]);
        if (!force && signature === next) return;
        if (model && source !== file?.content) {
            selected = -1;
            pageSelected = false;
        }
        signature = next;
        source = file?.content || "";
        if (!file) {
            model = null;
            propertiesOpen = false;
            propertiesCollapsed = false;
            $("properties-section").hidden = true;
            $("project-properties").hidden = true;
            $("properties-reopen").hidden = true;
            $("project-properties-toggle").disabled = true;
            $("project-properties-toggle").setAttribute(
                "aria-expanded",
                "false",
            );
            frame.srcdoc = "";
            message("Choose or create an HTML file to begin.");
            return;
        }
        cssName = workspace.pageStyleName(file.name);
        cssSource =
            state.files.find((item) => item.name === cssName)?.content || "";
        cssDraft = cssSource;
        model = new DOMParser().parseFromString(source, "text/html");
        if (!model.title.trim()) model.title = "My page";
        model.body.style.setProperty("margin", "0", "important");
        for (const child of model.body.querySelectorAll<HTMLElement>("*"))
            child.style.setProperty("margin", "0", "important");
        for (const link of model.querySelectorAll('link[rel="stylesheet"]')) {
            try {
                const url = new URL(
                    link.getAttribute("href") || "",
                    "https://workspace.invalid/" + file.name,
                );
                const path = decodeURIComponent(url.pathname.slice(1));
                if (
                    url.origin === "https://workspace.invalid" &&
                    /\.css$/i.test(path) &&
                    state.files.some((item) => item.name === path)
                ) {
                    cssName = path;
                    cssSource = state.files.find(
                        (item) => item.name === path,
                    )!.content;
                    cssDraft = cssSource;
                    break;
                }
            } catch {
                /* Retain malformed source links. */
            }
        }
        elements = [...model!.body.querySelectorAll<HTMLElement>("*")].filter(
            editable,
        );
        // Older copies retained their source's editable class. Detach those
        // aliases before another edit can move both elements through one rule.
        for (const el of elements) {
            const aliases = [...el.classList].slice(1).filter(isElementClass);
            if (!aliases.length) continue;
            const style = copyStyle(el);
            el.classList.remove(...aliases);
            el.style.cssText = style.cssText;
        }
        if (!elements[selected]) selected = -1;
        if (pageSelected && !preview) selected = -1;
        inspector();
        renderFrame(state.files, file.name);
        if (state.blocked)
            message(
                "Workspace changed elsewhere or storage is unreadable. Reload before editing.",
            );
    }
    // Update selection without writing editing markers into the source.
    function select(index: number) {
        selected = index;
        pageSelected = false;
        propertiesOpen = index >= 0 && !preview;
        propertiesCollapsed = false;
        inspector();
        decorate();
    }
    function selectPage() {
        selected = -1;
        pageSelected = true;
        propertiesOpen = !preview;
        propertiesCollapsed = false;
        inspector();
        decorate();
    }
    function propertyTarget() {
        return pageSelected
            ? (model?.body ?? null)
            : (elements[selected] ?? null);
    }
    // Show properties only for an editable selection outside clean
    // preview.
    function inspector() {
        const el = pageSelected ? (model?.body ?? null) : elements[selected];
        const toggle = $("project-properties-toggle");
        if (!el || preview) {
            propertiesOpen = false;
            propertiesCollapsed = false;
        }
        const open = !!el && propertiesOpen && !preview;
        toggle.disabled = !el || preview;
        toggle.setAttribute("aria-expanded", String(open));
        $("project-properties").hidden = !el;
        $("properties-section").hidden = !open;
        $("properties-reopen").hidden = !el || preview || !propertiesCollapsed;
        $("project-error").textContent = "";
        if (!el) return;
        renderPropertyFields(el);
        $("properties-title").textContent = pageSelected
            ? "Page properties"
            : "Element properties";
        $("project-tag").textContent = pageSelected
            ? model?.title || "My page"
            : elementName(el);
        $("project-text").hidden = pageSelected;
        document.querySelector<HTMLLabelElement>(
            'label[for="project-text"]',
        )!.hidden = pageSelected;
        const textField = $("project-text");
        const keepTextFocus = document.activeElement === textField;
        const selectionStart = textField.selectionStart;
        const selectionEnd = textField.selectionEnd;
        textField.value = el.textContent;
        textField.disabled = el.children.length > 0 || voids.has(el.tagName);
        if (keepTextFocus)
            textField.setSelectionRange(
                Math.min(selectionStart, textField.value.length),
                Math.min(selectionEnd, textField.value.length),
            );
        $("project-link").hidden = pageSelected || el.tagName !== "A";
        $("project-href").value = el.getAttribute("href") || "";
    }
    // Assign a unique tag-based class when the element has none.
    function ensureClass(el: HTMLElement) {
        if (el.classList.length) return el.classList[0];
        let n = 1;
        while (model!.querySelector("." + el.localName + n)) n++;
        el.className = el.localName + n;
        return el.classList[0];
    }
    function ensureFreshClass(el: HTMLElement) {
        let n = 1;
        let name = "ws-new-" + el.localName + "-" + n;
        const hasRule = (candidate: string) => {
            try {
                const sheet = new CSSStyleSheet();
                sheet.replaceSync(cssDraft);
                return [...sheet.cssRules].some(
                    (rule) =>
                        rule instanceof CSSStyleRule &&
                        rule.selectorText === "." + CSS.escape(candidate),
                );
            } catch {
                return false;
            }
        };
        while (model!.querySelector("." + CSS.escape(name)) || hasRule(name))
            name = "ws-new-" + el.localName + "-" + ++n;
        el.className = name;
        return name;
    }
    function silentAudioPlaceholder() {
        const sampleCount = 800;
        const wav = new Uint8Array(44 + sampleCount);
        const view = new DataView(wav.buffer);
        const writeText = (offset: number, value: string) => {
            for (let i = 0; i < value.length; i++)
                wav[offset + i] = value.charCodeAt(i);
        };
        writeText(0, "RIFF");
        view.setUint32(4, 36 + sampleCount, true);
        writeText(8, "WAVEfmt ");
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, 8000, true);
        view.setUint32(28, 8000, true);
        view.setUint16(32, 1, true);
        view.setUint16(34, 8, true);
        writeText(36, "data");
        view.setUint32(40, sampleCount, true);
        wav.fill(128, 44);
        const binary = Array.from(wav, (byte) =>
            String.fromCharCode(byte),
        ).join("");
        return "data:audio/wav;base64," + btoa(binary);
    }
    // Read the first class rule and inline overrides, not the computed
    // cascade.
    function styleFor(el: HTMLElement) {
        const style = document.createElement("span").style;
        try {
            const sheet = new CSSStyleSheet();
            sheet.replaceSync(cssDraft);
            for (const rule of sheet.cssRules)
                if (
                    rule instanceof CSSStyleRule &&
                    el.classList.length &&
                    rule.selectorText === "." + CSS.escape(el.classList[0])
                )
                    style.cssText += rule.style.cssText;
        } catch {
            /* Unsupported rules stay preserved in the CSS source. */
        }
        style.cssText += el.getAttribute("style") || "";
        return style;
    }
    function isElementClass(name: string) {
        return cssDraft.includes(
            "/* Element " + encodeURIComponent(name) + " */",
        );
    }
    function copyStyle(el: HTMLElement) {
        const style = document.createElement("span").style;
        // Keep styles inherited from old copy aliases, with the element's own
        // editable rule taking precedence. Inline edits remain the final layer.
        for (const name of [...el.classList].reverse()) {
            if (!isElementClass(name)) continue;
            const proxy = document.createElement("span");
            proxy.className = name;
            style.cssText += styleFor(proxy).cssText;
        }
        style.cssText += styleFor(el).cssText;
        return style;
    }
    function isolateEditableClass(el: HTMLElement) {
        const name = el.classList[0];
        if (!name) {
            ensureFreshClass(el);
            return;
        }
        if (model!.querySelectorAll("." + CSS.escape(name)).length < 2) return;
        const oldClasses = [...el.classList];
        const inheritedStyle = copyStyle(el);
        ensureFreshClass(el);
        el.classList.add(
            ...oldClasses.filter((oldName) => !isElementClass(oldName)),
        );
        if (inheritedStyle.length) writeStyle(el, inheritedStyle);
    }
    // Replace only this class's marked block in the linked stylesheet.
    function writeStyle(el: HTMLElement, style: CSSStyleDeclaration) {
        const name = ensureClass(el),
            marker = encodeURIComponent(name),
            start = "/* Element " + marker + " */",
            end = "/* End " + marker + " */";
        const from = cssDraft.indexOf(start),
            to = cssDraft.indexOf(end, from);
        if (from >= 0 && to >= 0)
            cssDraft =
                cssDraft.slice(0, from) + cssDraft.slice(to + end.length);
        const indent = " ".repeat(workspace.snapshot().indentSize);
        const declarations = [...style]
            .map(
                (key) =>
                    indent +
                    key +
                    ": " +
                    style.getPropertyValue(key) +
                    (style.getPropertyPriority(key) ? " !important" : "") +
                    ";",
            )
            .join("\n");
        // Keep repeated visual edits from accumulating blank lines in the linked CSS.
        const normalizedCss = cssDraft
            .replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, "\n\n")
            .trimEnd();
        cssDraft =
            normalizedCss +
            (normalizedCss ? "\n\n" : "") +
            start +
            "\n." +
            CSS.escape(name) +
            " {\n" +
            declarations +
            "\n}\n" +
            end +
            "\n";
    }
    const attributeNames =
        "id title lang dir autofocus autocorrect nonce is exportparts writingsuggestions role aria-label aria-describedby tabindex hidden inert contenteditable draggable spellcheck translate accesskey autocapitalize inputmode enterkeyhint slot part popover itemid itemprop itemref itemscope itemtype".split(
            " ",
        );
    const linkNames =
        "target rel download hreflang type referrerpolicy ping".split(" ");
    const styleGroups = {
        "Layout & spacing":
            "display position top right bottom left z-index gap flex-direction flex-wrap justify-content align-items align-content align-self flex-grow flex-shrink flex-basis order grid-template-columns grid-template-rows grid-column grid-row",
        Dimensions: "min-height max-height min-width max-width aspect-ratio",
        Text: "color font-family font-size font-weight font-style line-height letter-spacing word-spacing text-align text-decoration text-transform text-indent white-space word-break",
        Appearance:
            "background-color background-image background-size background-position border-radius box-shadow opacity cursor visibility",
    };
    const lengthUnits = [
        "",
        "px",
        "%",
        "em",
        "rem",
        "vw",
        "vh",
        "vmin",
        "vmax",
        "ch",
        "ex",
        "cm",
        "mm",
        "in",
        "pt",
        "pc",
        "auto",
        "normal",
        "min-content",
        "max-content",
        "fit-content",
        "inherit",
        "initial",
        "unset",
        "custom",
    ];
    const commonLengthUnits = ["px", "%", "em", "rem"];
    const advancedLengthUnits = [
        ...commonLengthUnits,
        "vw",
        "vh",
        "vmin",
        "vmax",
        "ch",
        "ex",
        "custom",
    ];
    const lengthProperties = new Set(
        "width height min-width max-width min-height max-height top right bottom left margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left gap row-gap column-gap font-size line-height letter-spacing word-spacing text-indent border-radius border-width".split(
            " ",
        ),
    );
    const cssDefaults: Record<string, string> = {
        display: "block",
        position: "static",
        top: "auto",
        right: "auto",
        bottom: "auto",
        left: "auto",
        "z-index": "auto",
        color: "rgb(0, 0, 0)",
        "font-family": "Arial, sans-serif",
        "font-size": "16px",
        "font-weight": "400",
        "font-style": "normal",
        "line-height": "normal",
        "text-align": "start",
        "background-color": "rgba(0, 0, 0, 0)",
        "background-image": "none",
        "background-size": "auto",
        "background-position": "0% 0%",
        border: "none",
        "border-radius": "0px",
        "border-width": "0px",
        opacity: "1",
        visibility: "visible",
        cursor: "auto",
        gap: "normal",
        width: "auto",
        height: "auto",
        "min-width": "auto",
        "max-width": "none",
        "min-height": "auto",
        "max-height": "none",
        "margin-top": "0px",
        "margin-right": "0px",
        "margin-bottom": "0px",
        "margin-left": "0px",
        "padding-top": "0px",
        "padding-right": "0px",
        "padding-bottom": "0px",
        "padding-left": "0px",
    };
    // Read the selected node's exact rendered values for useful defaults.
    function computedStyleFor(el: HTMLElement) {
        const index = elements.indexOf(el);
        const rendered = frame.contentDocument?.querySelector<HTMLElement>(
            '[data-workspace-element="' + index + '"]',
        );
        return rendered || el === model?.body
            ? frame.contentWindow?.getComputedStyle(
                  rendered || frame.contentDocument!.body,
              ) || null
            : null;
    }
    // Separate numeric CSS lengths from their selected unit.
    function splitLength(value: string) {
        const match = value.trim().match(/^(-?(?:\d+\.?\d*|\.\d+))(.*)$/);
        if (!match)
            return {
                amount: "",
                unit: lengthUnits.includes(value) ? value : "custom",
            };
        const unit = match[2] || "";
        return {
            amount: match[1],
            unit: lengthUnits.includes(unit) ? unit : "custom",
        };
    }
    function colorHex(value: string) {
        if (!value || !CSS.supports("color", value)) return null;
        const context = document.createElement("canvas").getContext("2d");
        if (!context) return null;
        context.fillStyle = "#000000";
        context.fillStyle = value;
        const normalized = context.fillStyle;
        if (/^#[\da-f]{6}$/i.test(normalized)) return normalized.toLowerCase();
        const channels = normalized.match(
            /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i,
        );
        if (!channels) return null;
        return (
            "#" +
            channels
                .slice(1, 4)
                .map((channel) =>
                    Number(channel).toString(16).padStart(2, "0"),
                )
                .join("")
        );
    }
    function colorAlpha(value: string) {
        const match = value
            .trim()
            .match(/^rgba\([^,]+,\s*[^,]+,\s*[^,]+,\s*([\d.]+)\s*\)$/i);
        if (!match) return 1;
        return Math.max(0, Math.min(1, Number(match[1])));
    }
    function rgbToHsl(hex: string) {
        const red = parseInt(hex.slice(1, 3), 16) / 255,
            green = parseInt(hex.slice(3, 5), 16) / 255,
            blue = parseInt(hex.slice(5, 7), 16) / 255,
            max = Math.max(red, green, blue),
            min = Math.min(red, green, blue),
            delta = max - min;
        let hue = 0;
        const lightness = (max + min) / 2;
        let saturation = 0;
        if (delta) {
            saturation = delta / (1 - Math.abs(2 * lightness - 1));
            hue =
                max === red
                    ? ((green - blue) / delta) % 6
                    : max === green
                      ? (blue - red) / delta + 2
                      : (red - green) / delta + 4;
            hue = (hue * 60 + 360) % 360;
        }
        return { hue, saturation, lightness };
    }
    function hslToHex(hue: number, saturation: number, lightness: number) {
        const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation,
            part = chroma * (1 - Math.abs(((hue / 60) % 2) - 1)),
            offset = lightness - chroma / 2;
        const rgb: [number, number, number] =
            hue < 60
                ? [chroma, part, 0]
                : hue < 120
                  ? [part, chroma, 0]
                  : hue < 180
                    ? [0, chroma, part]
                    : hue < 240
                      ? [0, part, chroma]
                      : hue < 300
                        ? [part, 0, chroma]
                        : [chroma, 0, part];
        return (
            "#" +
            rgb
                .map((channel) =>
                    Math.round((channel + offset) * 255)
                        .toString(16)
                        .padStart(2, "0"),
                )
                .join("")
        );
    }
    // Create a labeled field, retaining existing values outside known
    // keyword lists.
    function propertyInput(
        parent: HTMLElement,
        label: string,
        value: string,
        type: PropertyType,
        key: string,
    ) {
        const wrapper = document.createElement("div");
        wrapper.className = "property-field";
        const caption = document.createElement("label");
        caption.textContent = label;
        if (
            type === "style" &&
            ["color", "background-color", "border-color"].includes(key)
        ) {
            const input = document.createElement("input");
            input.type = "text";
            input.value = value;
            input.placeholder =
                key === "background-color" ? "transparent" : "#000000";
            input.dataset.propertyType = type;
            input.dataset.propertyKey = key;
            input.dataset.initialValue = value;
            const initialColor = colorHex(value) || "#000000";
            const pickerButton = document.createElement("button");
            pickerButton.type = "button";
            pickerButton.className = "property-color-picker-button";
            pickerButton.setAttribute("aria-label", "Choose " + label);
            pickerButton.setAttribute("aria-expanded", "false");
            const swatch = document.createElement("span");
            swatch.className = "property-color-swatch";
            swatch.setAttribute("aria-hidden", "true");
            swatch.style.setProperty("--property-color", initialColor);
            const popup = document.createElement("div");
            popup.className = "property-color-popover";
            popup.hidden = true;
            popup.setAttribute("role", "dialog");
            popup.setAttribute("aria-label", label + " picker");
            const popupId =
                "property-color-picker-" +
                key +
                "-" +
                Math.random().toString(36).slice(2, 8);
            popup.id = popupId;
            pickerButton.setAttribute("aria-controls", popupId);
            const plane = document.createElement("div");
            plane.className = "property-color-plane";
            plane.tabIndex = 0;
            plane.setAttribute("role", "slider");
            plane.setAttribute("aria-label", "Saturation and brightness");
            plane.setAttribute("aria-valuemin", "0");
            plane.setAttribute("aria-valuemax", "100");
            const hue = document.createElement("input");
            hue.type = "range";
            hue.min = "0";
            hue.max = "360";
            hue.setAttribute("aria-label", "Hue");
            const opacity = document.createElement("input");
            opacity.type = "range";
            opacity.min = "0";
            opacity.max = "100";
            opacity.value = "100";
            opacity.value = String(Math.round(colorAlpha(value) * 100));
            opacity.setAttribute("aria-label", "Opacity");
            const format = document.createElement("select");
            format.className = "property-color-format";
            for (const name of ["HEX", "RGB", "HSL"]) {
                const option = document.createElement("option");
                option.value = name;
                option.textContent = name;
                format.append(option);
            }
            format.value = "RGB";
            format.setAttribute("aria-label", "Color value format");
            const channels = document.createElement("div");
            channels.className = "property-color-channels";
            const channelInputs = [0, 1, 2].map((index) => {
                const channel = document.createElement("input");
                channel.type = "number";
                channel.setAttribute(
                    "aria-label",
                    "Color channel " + (index + 1),
                );
                channel.step = "any";
                channels.append(channel);
                return channel;
            });
            const channelLabels = document.createElement("div");
            channelLabels.className = "property-color-channel-labels";
            const channelNames = ["R", "G", "B"].map((name) => {
                const label = document.createElement("span");
                label.textContent = name;
                channelLabels.append(label);
                return label;
            });
            const presets = document.createElement("div");
            presets.className = "property-color-presets";
            for (const preset of [
                "#000000",
                "#ffffff",
                "#ef4444",
                "#f97316",
                "#eab308",
                "#22c55e",
                "#06b6d4",
                "#3b82f6",
                "#8b5cf6",
                "#ec4899",
            ]) {
                const button = document.createElement("button");
                button.type = "button";
                button.style.setProperty("--preset-color", preset);
                button.setAttribute("aria-label", preset);
                presets.append(button);
            }
            const valueOutput = document.createElement("output");
            const dragHandle = document.createElement("button");
            dragHandle.type = "button";
            dragHandle.className = "property-color-drag-handle";
            dragHandle.textContent = "Color picker";
            dragHandle.setAttribute("aria-label", "Move color picker");
            dragHandle.title = "Drag to move the color picker";
            const initialHsl = rgbToHsl(initialColor);
            let selectedHue = initialHsl.hue,
                selectedSaturation = initialHsl.saturation,
                selectedLightness = initialHsl.lightness;
            let colorSaveTimer = 0;
            hue.value = String(selectedHue);
            const savePickerColor = () => {
                window.clearTimeout(colorSaveTimer);
                colorSaveTimer = window.setTimeout(() => {
                    const selectedElement = propertyTarget();
                    const nextValue = input.value.trim();
                    if (
                        !selectedElement ||
                        propertyTarget() !== selectedElement ||
                        workspace.snapshot().blocked ||
                        !CSS.supports(key, nextValue)
                    )
                        return;
                    const style = styleFor(selectedElement);
                    style.setProperty(
                        key,
                        nextValue,
                        style.getPropertyPriority(key),
                    );
                    mutate(() => writeStyle(selectedElement, style));
                }, 120);
            };
            const updateColor = (syncTextField = true, applyToPage = true) => {
                const hex = hslToHex(
                    selectedHue,
                    selectedSaturation,
                    selectedLightness,
                );
                const alpha = Number(opacity.value) / 100;
                pickerButton.style.setProperty("--property-color", hex);
                const alphaColor =
                    "rgba(" +
                    parseInt(hex.slice(1, 3), 16) +
                    ", " +
                    parseInt(hex.slice(3, 5), 16) +
                    ", " +
                    parseInt(hex.slice(5, 7), 16) +
                    ", " +
                    alpha +
                    ")";
                swatch.style.setProperty(
                    "--property-color",
                    alpha < 1 ? alphaColor : hex,
                );
                popup.style.setProperty(
                    "--property-color",
                    alpha < 1 ? alphaColor : hex,
                );
                plane.style.setProperty(
                    "--picker-hue",
                    "hsl(" + selectedHue + " 100% 50%)",
                );
                valueOutput.textContent =
                    alpha === 1 ? hex : hex + " · " + opacity.value + "%";
                const channelValues =
                    format.value === "HEX"
                        ? [hex]
                        : format.value === "RGB"
                          ? [
                                parseInt(hex.slice(1, 3), 16),
                                parseInt(hex.slice(3, 5), 16),
                                parseInt(hex.slice(5, 7), 16),
                            ]
                          : [
                                Math.round(selectedHue),
                                Math.round(selectedSaturation * 100),
                                Math.round(selectedLightness * 100),
                            ];
                channelInputs.forEach((channel, index) => {
                    channel.hidden = format.value === "HEX" && index > 0;
                    if (document.activeElement !== channel)
                        channel.value = String(channelValues[index] ?? "");
                });
                channelInputs[0].type =
                    format.value === "HEX" ? "text" : "number";
                channelNames.forEach((label, index) => {
                    label.hidden = format.value === "HEX" && index > 0;
                    label.textContent =
                        format.value === "HEX"
                            ? "HEX"
                            : format.value === "RGB"
                              ? ["R", "G", "B"][index]
                              : ["H", "S", "L"][index];
                });
                if (syncTextField)
                    input.value =
                        alpha === 1
                            ? hex
                            : "rgba(" +
                              parseInt(hex.slice(1, 3), 16) +
                              ", " +
                              parseInt(hex.slice(3, 5), 16) +
                              ", " +
                              parseInt(hex.slice(5, 7), 16) +
                              ", " +
                              alpha +
                              ")";
                if (applyToPage) savePickerColor();
            };
            const updateFromPlane = (event: PointerEvent) => {
                const rect = plane.getBoundingClientRect();
                selectedSaturation = Math.max(
                    0,
                    Math.min(1, (event.clientX - rect.left) / rect.width),
                );
                selectedLightness = Math.max(
                    0,
                    Math.min(1, 1 - (event.clientY - rect.top) / rect.height),
                );
                plane.style.setProperty(
                    "--picker-x",
                    selectedSaturation * 100 + "%",
                );
                plane.style.setProperty(
                    "--picker-y",
                    (1 - selectedLightness) * 100 + "%",
                );
                plane.setAttribute(
                    "aria-valuenow",
                    String(Math.round(selectedSaturation * 100)),
                );
                plane.setAttribute(
                    "aria-valuetext",
                    Math.round(selectedSaturation * 100) +
                        "% saturation, " +
                        Math.round(selectedLightness * 100) +
                        "% brightness",
                );
                updateColor();
            };
            pickerButton.addEventListener("click", () => {
                popup.hidden = !popup.hidden;
                pickerButton.setAttribute(
                    "aria-expanded",
                    String(!popup.hidden),
                );
                if (!popup.hidden) {
                    popup.hidden = false;
                    popup.style.position = "fixed";
                    document.body.append(popup);
                    const buttonRect = pickerButton.getBoundingClientRect();
                    const popupRect = popup.getBoundingClientRect();
                    const margin = 12;
                    const gap = 8;
                    const maxLeft = Math.max(
                        margin,
                        innerWidth - popupRect.width - margin,
                    );
                    const left = Math.max(
                        margin,
                        Math.min(buttonRect.left, maxLeft),
                    );
                    const belowTop = buttonRect.bottom + gap;
                    const aboveTop = buttonRect.top - popupRect.height - gap;
                    const fitsBelow =
                        belowTop + popupRect.height <= innerHeight - margin;
                    const fitsAbove = aboveTop >= margin;
                    const top =
                        fitsBelow || !fitsAbove
                            ? Math.min(
                                  belowTop,
                                  Math.max(
                                      margin,
                                      innerHeight - popupRect.height - margin,
                                  ),
                              )
                            : aboveTop;
                    popup.style.left = left + "px";
                    popup.style.top = top + "px";
                    popup.style.maxHeight =
                        Math.max(160, innerHeight - margin * 2) + "px";
                    updateColor(false, false);
                    plane.focus();
                } else {
                    popup.remove();
                }
            });
            hue.addEventListener("input", () => {
                selectedHue = Number(hue.value);
                updateColor();
            });
            opacity.addEventListener("input", () => updateColor());
            format.addEventListener("change", (event) => {
                event.stopPropagation();
                updateColor();
            });
            channelInputs.forEach((channel) => {
                channel.addEventListener("input", () => {
                    if (format.value === "HEX") {
                        const hex = colorHex(channel.value);
                        if (!hex) return;
                        const selected = rgbToHsl(hex);
                        selectedHue = selected.hue;
                        selectedSaturation = selected.saturation;
                        selectedLightness = selected.lightness;
                    } else {
                        const values = channelInputs.map((item) =>
                            Number(item.value),
                        );
                        if (values.some((item) => !Number.isFinite(item)))
                            return;
                        if (format.value === "HSL") {
                            selectedHue = Math.max(
                                0,
                                Math.min(360, values[0]),
                            );
                            selectedSaturation =
                                Math.max(0, Math.min(100, values[1])) / 100;
                            selectedLightness =
                                Math.max(0, Math.min(100, values[2])) / 100;
                        } else {
                            const hex =
                                "#" +
                                values
                                    .map((item) =>
                                        Math.max(
                                            0,
                                            Math.min(255, Math.round(item)),
                                        )
                                            .toString(16)
                                            .padStart(2, "0"),
                                    )
                                    .join("");
                            const selected = rgbToHsl(hex);
                            selectedHue = selected.hue;
                            selectedSaturation = selected.saturation;
                            selectedLightness = selected.lightness;
                        }
                    }
                    hue.value = String(selectedHue);
                    updateColor();
                });
            });
            presets.addEventListener("click", (event) => {
                const target = event.target;
                if (!(target instanceof HTMLButtonElement)) return;
                const selected = rgbToHsl(
                    target.style.getPropertyValue("--preset-color"),
                );
                selectedHue = selected.hue;
                selectedSaturation = selected.saturation;
                selectedLightness = selected.lightness;
                hue.value = String(selectedHue);
                updateColor();
            });
            plane.addEventListener("pointerdown", (event) => {
                plane.setPointerCapture(event.pointerId);
                updateFromPlane(event);
            });
            let dragOffsetX = 0;
            let dragOffsetY = 0;
            dragHandle.addEventListener("pointerdown", (event) => {
                if (event.button !== 0) return;
                const rect = popup.getBoundingClientRect();
                dragOffsetX = event.clientX - rect.left;
                dragOffsetY = event.clientY - rect.top;
                dragHandle.setPointerCapture(event.pointerId);
                event.preventDefault();
            });
            dragHandle.addEventListener("pointermove", (event) => {
                if (!dragHandle.hasPointerCapture(event.pointerId)) return;
                const rect = popup.getBoundingClientRect();
                const margin = 8;
                popup.style.left =
                    Math.max(
                        margin,
                        Math.min(
                            event.clientX - dragOffsetX,
                            innerWidth - rect.width - margin,
                        ),
                    ) + "px";
                popup.style.top =
                    Math.max(
                        margin,
                        Math.min(
                            event.clientY - dragOffsetY,
                            innerHeight - rect.height - margin,
                        ),
                    ) + "px";
            });
            dragHandle.addEventListener("keydown", (event) => {
                const delta = event.shiftKey ? 24 : 8;
                const rect = popup.getBoundingClientRect();
                let left = rect.left;
                let top = rect.top;
                if (event.key === "ArrowLeft") left -= delta;
                else if (event.key === "ArrowRight") left += delta;
                else if (event.key === "ArrowUp") top -= delta;
                else if (event.key === "ArrowDown") top += delta;
                else return;
                event.preventDefault();
                popup.style.left =
                    Math.max(8, Math.min(left, innerWidth - rect.width - 8)) +
                    "px";
                popup.style.top =
                    Math.max(8, Math.min(top, innerHeight - rect.height - 8)) +
                    "px";
            });
            plane.addEventListener("pointermove", (event) => {
                if (plane.hasPointerCapture(event.pointerId))
                    updateFromPlane(event);
            });
            plane.addEventListener("keydown", (event) => {
                const step = event.shiftKey ? 0.1 : 0.02;
                if (event.key === "ArrowLeft") selectedSaturation -= step;
                else if (event.key === "ArrowRight")
                    selectedSaturation += step;
                else if (event.key === "ArrowUp") selectedLightness += step;
                else if (event.key === "ArrowDown") selectedLightness -= step;
                else return;
                event.preventDefault();
                selectedSaturation = Math.max(
                    0,
                    Math.min(1, selectedSaturation),
                );
                selectedLightness = Math.max(
                    0,
                    Math.min(1, selectedLightness),
                );
                updateColor();
            });
            popup.addEventListener("keydown", (event) => {
                if (event.key !== "Escape") return;
                popup.hidden = true;
                pickerButton.setAttribute("aria-expanded", "false");
                popup.remove();
                pickerButton.focus();
            });
            document.addEventListener("pointerdown", (event) => {
                if (
                    popup.hidden ||
                    popup.contains(event.target as Node) ||
                    pickerButton.contains(event.target as Node)
                )
                    return;
                popup.hidden = true;
                popup.remove();
                pickerButton.setAttribute("aria-expanded", "false");
            });
            const controls = document.createElement("div");
            controls.className = "property-color-controls";
            controls.append(format, channels, channelLabels, presets);
            popup.append(
                dragHandle,
                plane,
                hue,
                opacity,
                controls,
                valueOutput,
            );
            pickerButton.style.setProperty("--property-color", initialColor);
            input.addEventListener("input", () => {
                const normalized = colorHex(input.value.trim());
                if (normalized) {
                    pickerButton.style.setProperty(
                        "--property-color",
                        normalized,
                    );
                    swatch.style.setProperty("--property-color", normalized);
                    const updated = rgbToHsl(normalized);
                    selectedHue = updated.hue;
                    selectedSaturation = updated.saturation;
                    selectedLightness = updated.lightness;
                    opacity.value = String(
                        Math.round(colorAlpha(input.value.trim()) * 100),
                    );
                    hue.value = String(selectedHue);
                    plane.style.setProperty(
                        "--picker-hue",
                        "hsl(" + selectedHue + " 100% 50%)",
                    );
                    updateColor(false, false);
                }
            });
            const control = document.createElement("div");
            control.className = "property-color-control";
            pickerButton.append(swatch);
            control.append(pickerButton, input, popup);
            plane.style.setProperty(
                "--picker-x",
                selectedSaturation * 100 + "%",
            );
            plane.style.setProperty(
                "--picker-y",
                (1 - selectedLightness) * 100 + "%",
            );
            updateColor(false, false);
            wrapper.append(caption, control);
            parent.append(wrapper);
            propertyHelp.attach(caption, input, key);
            return;
        }
        const options = propertyHelp.options(type, key);
        const input = document.createElement(options ? "select" : "input");
        if (options) {
            for (const choice of ["", ...options]) {
                const option = document.createElement("option");
                option.value = choice;
                option.textContent =
                    choice === ""
                        ? "Not set"
                        : choice === "true" &&
                            [
                                "autofocus",
                                "inert",
                                "itemscope",
                                "hidden",
                            ].includes(key)
                          ? "Enabled"
                          : choice;
                input.append(option);
            }
            if (value && !options.includes(value)) {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = value + " (current)";
                input.append(option);
            }
        }
        input.value = value;
        if (input instanceof HTMLInputElement)
            input.placeholder =
                key === "font-size" || key === "border-radius"
                    ? "16"
                    : key === "display"
                      ? "block"
                      : key === "width" || key === "height"
                        ? "auto"
                        : key === "gap"
                          ? "0"
                          : "Enter " + label.toLowerCase();
        input.dataset.propertyType = type;
        input.dataset.propertyKey! = key;
        input.dataset.initialValue = value;
        if (type === "style" && ["font-size", "border-radius"].includes(key)) {
            const match = value.trim().match(/^(-?(?:\d+\.?\d*|\.\d+))px$/i);
            const pxInput = document.createElement("input");
            pxInput.type = match || !value ? "number" : "text";
            pxInput.inputMode = "decimal";
            pxInput.min = "0";
            pxInput.step = "any";
            pxInput.value = match ? match[1] : value;
            pxInput.placeholder = "16";
            pxInput.dataset.propertyType = type;
            pxInput.dataset.propertyKey = key;
            pxInput.dataset.initialValue = value;
            pxInput.dataset.unitControl =
                match || !value ? "px-only" : "px-existing";
            pxInput.dataset.initialAmount = pxInput.value;
            pxInput.dataset.initialUnit = "px";
            const suffix = document.createElement("span");
            suffix.className = "property-unit-label";
            suffix.textContent = "px";
            const control = document.createElement("div");
            control.className = "property-static-length-control";
            control.append(pxInput, suffix);
            wrapper.append(caption, control);
            parent.append(wrapper);
            propertyHelp.attach(caption, input, key);
            return;
        }
        if (type === "style" && lengthProperties.has(key) && !options) {
            const parsed = splitLength(value);
            input.value = parsed.unit === "custom" ? value : parsed.amount;
            const unit = document.createElement("select");
            unit.className = "property-unit";
            unit.setAttribute("aria-label", label + " unit");
            const units = workspace.snapshot().settings.advancedUnits
                ? advancedLengthUnits
                : commonLengthUnits;
            const availableUnits = units.includes(parsed.unit)
                ? units
                : [...units, parsed.unit];
            for (const optionValue of availableUnits) {
                const option = document.createElement("option");
                option.value = optionValue;
                option.textContent = optionValue || "unitless";
                unit.append(option);
            }
            unit.value = parsed.unit;
            unit.dataset.initialUnit = parsed.unit;
            let selectedUnit = parsed.unit;
            input.dataset.initialAmount = input.value;
            input.dataset.initialUnit = parsed.unit;
            input.dataset.unitControl = "true";
            input.disabled = [
                "auto",
                "normal",
                "min-content",
                "max-content",
                "fit-content",
                "inherit",
                "initial",
                "unset",
            ].includes(unit.value);
            unit.addEventListener("change", () => {
                if (selectedUnit === "custom" && unit.value !== "custom")
                    input.value = "";
                const keywordUnits = [
                    "auto",
                    "normal",
                    "min-content",
                    "max-content",
                    "fit-content",
                    "inherit",
                    "initial",
                    "unset",
                ];
                input.disabled =
                    unit.value !== "custom" &&
                    keywordUnits.includes(unit.value);
                if (input.disabled) input.value = "";
                else if (unit.value === "custom") input.focus();
                else if (
                    !input.value.trim() &&
                    keywordUnits.includes(selectedUnit)
                )
                    input.value = "0";
                selectedUnit = unit.value;
            });
            const control = document.createElement("div");
            control.className = "property-input-with-unit";
            control.append(input, unit);
            wrapper.append(caption, control);
            parent.append(wrapper);
            propertyHelp.attach(caption, input, key);
            return;
        }
        wrapper.append(caption, input);
        parent.append(wrapper);
        propertyHelp.attach(caption, input, key);
    }

    function staticLengthField(
        parent: HTMLElement,
        label: string,
        value: string,
        key: string,
    ) {
        const wrapper = document.createElement("div");
        wrapper.className = "property-field";
        const caption = document.createElement("label");
        caption.textContent = label;
        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "decimal";
        input.setAttribute("aria-label", label);
        const match = value
            .trim()
            .match(
                /^(-?(?:\d+\.?\d*|\.\d+))(px|%|em|rem|vw|vh|vmin|vmax|ch|ex|cm|mm|in|pt|pc)?$/i,
            );
        const suffix = document.createElement("span");
        suffix.className = "property-unit-label";
        suffix.textContent = "px";
        if (match) {
            input.value = match[1];
            suffix.textContent = match[2] || suffix.textContent;
        } else {
            input.value = value;
            suffix.hidden = true;
        }
        input.dataset.propertyType = "style";
        input.dataset.propertyKey = key;
        input.dataset.unitControl = "static";
        input.dataset.initialAmount = input.value;
        input.dataset.initialUnit = suffix.textContent;
        input.dataset.initialUnitHidden = String(suffix.hidden);
        input.addEventListener("input", () => {
            suffix.hidden = !/^\s*-?(?:\d+\.?\d*|\.\d+)\s*$/.test(input.value);
        });
        const control = document.createElement("div");
        control.className = "property-static-length-control";
        control.append(input, suffix);
        wrapper.append(caption, control);
        parent.append(wrapper);
        propertyHelp.attach(caption, input, key);
    }

    // Keep each box-model control inline and allow typed CSS values.
    function spacingFields(
        parent: HTMLElement,
        box: "margin" | "padding",
        style: CSSStyleDeclaration,
        computed: CSSStyleDeclaration | null,
    ) {
        const block = document.createElement("section");
        block.className = "property-spacing-block";
        const heading = document.createElement("h4");
        heading.textContent = box[0].toUpperCase() + box.slice(1);
        const group = document.createElement("div");
        group.className = "property-spacing-grid";
        block.append(heading, group);
        parent.append(block);
        for (const side of ["top", "right", "bottom", "left"]) {
            const key = box + "-" + side;
            const wrapper = document.createElement("div");
            wrapper.className = "property-field";
            const caption = document.createElement("label");
            caption.textContent = side[0].toUpperCase() + side.slice(1);
            const parsed = splitLength(
                style.getPropertyValue(key) ||
                    computed?.getPropertyValue(key) ||
                    cssDefaults[key] ||
                    "",
            );
            const value =
                style.getPropertyValue(key) ||
                computed?.getPropertyValue(key) ||
                cssDefaults[key] ||
                "";
            const input = document.createElement("input");
            input.type = "text";
            input.inputMode = "decimal";
            input.value = parsed.unit === "custom" ? value : parsed.amount;
            input.setAttribute("aria-label", box + " " + side);
            const suffix = document.createElement("span");
            suffix.className = "property-unit-label";
            suffix.textContent = "px";
            if (parsed.unit === "custom" || !parsed.amount) {
                suffix.hidden = true;
                input.value = value;
            } else suffix.textContent = parsed.unit || suffix.textContent;
            input.dataset.propertyType = "style";
            input.dataset.propertyKey = key;
            input.dataset.unitControl = "static";
            input.dataset.initialAmount = input.value;
            input.dataset.initialUnit = suffix.textContent;
            input.dataset.initialUnitHidden = String(suffix.hidden);
            input.addEventListener("input", () => {
                suffix.hidden = !/^\s*-?(?:\d+\.?\d*|\.\d+)\s*$/.test(
                    input.value,
                );
            });
            const controls = document.createElement("div");
            controls.className = "property-static-length-control";
            controls.append(input, suffix);
            wrapper.append(caption, controls);
            group.append(wrapper);
            propertyHelp.attach(caption, input, key);
            wrapper
                .querySelector<HTMLButtonElement>(".property-help-button")
                ?.setAttribute("aria-label", "Help for " + box + " " + side);
        }
    }

    // Rebuild grouped attribute and CSS controls for the selected
    // element.

    function renderPropertyFields(el: HTMLElement) {
        propertyHelp.close();
        const root = $("property-fields");
        const drawer = $("properties-section");
        const scrollTop = drawer.scrollTop;
        const focusedControl = root.querySelector<HTMLElement>(":focus");
        const focusControl = focusedControl?.dataset.propertyKey
            ? focusedControl
            : focusedControl?.parentElement?.querySelector<HTMLElement>(
                  "[data-property-key]",
              );
        const focusState = focusControl?.dataset.propertyKey
            ? {
                  id: focusControl.id,
                  type: focusControl.dataset.propertyType,
                  key: focusControl.dataset.propertyKey,
                  unit: focusControl.classList.contains("property-unit"),
                  start:
                      focusControl instanceof HTMLInputElement &&
                      focusControl.type === "text"
                          ? focusControl.selectionStart
                          : null,
                  end:
                      focusControl instanceof HTMLInputElement &&
                      focusControl.type === "text"
                          ? focusControl.selectionEnd
                          : null,
              }
            : focusedControl?.id
              ? { id: focusedControl.id }
              : null;
        root.replaceChildren();
        if (pageSelected) {
            const wrapper = document.createElement("div");
            wrapper.className = "property-field";
            const caption = document.createElement("label");
            caption.htmlFor = "page-title-property";
            caption.textContent = "Page title";
            const input = document.createElement("input");
            input.type = "text";
            input.id = "page-title-property";
            input.value = model?.title || "My page";
            input.placeholder = "My page";
            input.dataset.propertyKey = "page-title";
            input.setAttribute("aria-label", "Page title");
            wrapper.append(caption, input);
            root.append(wrapper);
        }
        const section = (parent: HTMLElement, title: string) => {
            const heading = document.createElement("h4");
            heading.textContent = title;
            const fields = document.createElement("div");
            fields.className = "property-grid";
            parent.append(heading, fields);
            return fields;
        };
        const common = section(root, "Common properties");
        propertyInput(
            common,
            "Class names",
            el.className || el.localName + (elements.indexOf(el) + 1),
            "class",
            "class",
        );
        const commonAttributes = [
            "id",
            "title",
            "role",
            "aria-label",
            ...(el.tagName === "IMG" ? ["alt"] : []),
        ];
        for (const name of commonAttributes)
            propertyInput(
                common,
                name,
                el.getAttribute(name) ?? "",
                "attribute",
                name,
            );
        if (["IMG", "AUDIO", "VIDEO"].includes(el.tagName)) {
            const replaceButton = document.createElement("button");
            replaceButton.type = "button";
            replaceButton.className = "property-replace-image";
            const mediaName = el.localName;
            replaceButton.textContent = `Choose ${mediaName} from device`;
            replaceButton.addEventListener("click", () => {
                if (el.tagName === "IMG")
                    openImagePicker(el as HTMLImageElement);
                else openMediaPicker(el as HTMLMediaElement);
            });
            root.append(replaceButton);
        }
        const style = styleFor(el),
            computed = computedStyleFor(el);
        const commonStyles = [
            "display",
            "width",
            "height",
            "gap",
            "color",
            "font-size",
            "background-color",
            "border-width",
            "border-color",
            "border-radius",
        ];
        spacingFields(common, "margin", style, computed);
        spacingFields(common, "padding", style, computed);
        const layout = section(root, "Layout");
        const typography = section(root, "Typography");
        const color = section(root, "Color");
        const border = section(root, "Border");
        const groups: Record<string, HTMLElement> = {
            display: layout,
            width: layout,
            height: layout,
            gap: layout,
            color: typography,
            "font-size": typography,
            "background-color": color,
            "border-width": border,
            "border-color": border,
            "border-radius": border,
        };
        for (const name of commonStyles) {
            const value =
                style.getPropertyValue(name) ||
                computed?.getPropertyValue(name) ||
                cssDefaults[name] ||
                "";
            if (name === "border-width")
                staticLengthField(border, name, value, name);
            else propertyInput(groups[name], name, value, "style", name);
        }

        if (!workspace.snapshot().settings.advancedProperties) {
            requestAnimationFrame(() => {
                drawer.scrollTop = scrollTop;
            });
            return;
        }
        const advanced = document.createElement("details");
        advanced.className = "advanced-properties";
        const advancedSummary = document.createElement("summary");
        advancedSummary.textContent = "Advanced Properties";
        advanced.append(advancedSummary);
        const advancedContent = document.createElement("div");
        advancedContent.className = "advanced-properties-content";
        root.append(advanced);
        advanced.open = advancedPropertiesOpen;
        advanced.addEventListener("toggle", () => {
            advancedPropertiesOpen = advanced.open;
        });

        const attrs = section(advancedContent, "HTML attributes");
        const advancedAttributes = [
            ...attributeNames.filter(
                (name) => !commonAttributes.includes(name),
            ),
            ...(el.tagName === "A" ? linkNames : []),
        ];
        for (const name of advancedAttributes)
            propertyInput(
                attrs,
                name,
                el.hasAttribute(name) &&
                    [
                        "autofocus",
                        "inert",
                        "itemscope",
                        "hidden",
                        "download",
                    ].includes(name)
                    ? el.getAttribute(name) || "true"
                    : (el.getAttribute(name) ?? ""),
                "attribute",
                name,
            );
        for (const [title, names] of Object.entries(styleGroups)) {
            const fields = section(advancedContent, title);
            for (const name of names
                .split(" ")
                .filter((property) => !commonStyles.includes(property))) {
                propertyInput(
                    fields,
                    name,
                    style.getPropertyValue(name) ||
                        computed?.getPropertyValue(name) ||
                        cssDefaults[name] ||
                        "",
                    "style",
                    name,
                );
            }
        }
        const extra = section(advancedContent, "Additional attributes & CSS");
        const attrLabel = document.createElement("label");
        attrLabel.textContent =
            "Additional attributes (JSON; empty string adds a boolean attribute)";
        const attrInput = document.createElement("textarea");
        attrInput.id = "extra-attributes";
        attrInput.rows = 4;
        const known = new Set([
            "class",
            "style",
            "href",
            ...attributeNames,
            ...linkNames,
        ]);
        attrInput.value = JSON.stringify(
            Object.fromEntries(
                [...el.attributes]
                    .filter((a) => !known.has(a.name) && !/^on/i.test(a.name))
                    .map((a) => [a.name, a.value]),
            ),
            null,
            2,
        );
        const attrField = document.createElement("div");
        attrField.className = "property-field";
        attrField.append(attrLabel, attrInput);
        extra.append(attrField);
        propertyHelp.attach(attrLabel, attrInput, "extra-attributes");
        const cssLabel = document.createElement("label");
        cssLabel.textContent = "Additional CSS declarations";
        const cssInput = document.createElement("textarea");
        cssInput.id = "extra-css";
        cssInput.rows = 4;
        const knownCSS = new Set([
            "width",
            "height",
            "margin",
            "padding",
            "border",
            "border-color",
            "border-style",
            "margin-top",
            "margin-right",
            "margin-bottom",
            "margin-left",
            "padding-top",
            "padding-right",
            "padding-bottom",
            "padding-left",
            ...Object.values(styleGroups).join(" ").split(" "),
        ]);
        cssInput.value = [...style]
            .filter((key) => !knownCSS.has(key))
            .map(
                (key) =>
                    key +
                    ": " +
                    style.getPropertyValue(key) +
                    (style.getPropertyPriority(key) ? " !important" : "") +
                    ";",
            )
            .join("\n");
        const cssField = document.createElement("div");
        cssField.className = "property-field";
        cssField.append(cssLabel, cssInput);
        extra.append(cssField);
        propertyHelp.attach(cssLabel, cssInput, "extra-css");
        advanced.append(advancedContent);
        requestAnimationFrame(() => {
            drawer.scrollTop = scrollTop;
            if (!focusState) return;
            const nextControl =
                "id" in focusState && focusState.id
                    ? root.querySelector<HTMLElement>(
                          "#" + CSS.escape(focusState.id),
                      )
                    : "type" in focusState
                      ? root.querySelector<HTMLElement>(
                            '[data-property-type="' +
                                CSS.escape(focusState.type || "") +
                                '"][data-property-key="' +
                                CSS.escape(focusState.key || "") +
                                '"]',
                        )
                      : null;
            const target =
                nextControl && "unit" in focusState && focusState.unit
                    ? nextControl.parentElement?.querySelector<HTMLElement>(
                          ".property-unit",
                      )
                    : nextControl;
            target?.focus();
            if (
                target instanceof HTMLInputElement &&
                target.type === "text" &&
                "start" in focusState &&
                focusState.start != null &&
                focusState.end != null
            )
                target.setSelectionRange(focusState.start, focusState.end);
        });
    }
    // Validate form values before applying attributes and linked class
    // styles.
    function applyPropertyFields(el: HTMLElement) {
        if (workspace.snapshot().blocked) return false;
        const attributesInput =
            $("property-fields").querySelector<HTMLTextAreaElement>(
                "#extra-attributes",
            );
        const attrs = attributesInput
            ? parseExtraAttributes(attributesInput.value)
            : {};
        if (!attrs)
            $("project-error").textContent =
                "Use an attribute JSON object with string values; event handlers are edited in Code.";
        else $("project-error").textContent = "";
        const oldStyle = styleFor(el),
            style = document.createElement("span").style;
        style.cssText = oldStyle.cssText;
        const extraCSSInput =
            $("property-fields").querySelector<HTMLTextAreaElement>(
                "#extra-css",
            );
        const knownCSS = new Set([
            "width",
            "height",
            "margin",
            "padding",
            ...Object.values(styleGroups).join(" ").split(" "),
            ...[...lengthProperties],
        ]);
        if (extraCSSInput)
            for (const key of [...style])
                if (!knownCSS.has(key)) style.removeProperty(key);
        if (extraCSSInput) {
            const extraStyle = document.createElement("span").style;
            extraStyle.cssText = extraCSSInput.value;
            for (const key of [...extraStyle])
                style.setProperty(
                    key,
                    extraStyle.getPropertyValue(key),
                    extraStyle.getPropertyPriority(key),
                );
        }
        for (const input of $(
            "property-fields",
        ).querySelectorAll<PropertyControl>("input, select")) {
            if (input.dataset.propertyType !== "style") continue;
            const key = input.dataset.propertyKey!,
                unitControl = input.dataset.unitControl,
                unit =
                    unitControl === "true"
                        ? input.parentElement?.querySelector<HTMLSelectElement>(
                              ".property-unit",
                          )
                        : null,
                suffix =
                    unitControl === "static"
                        ? input.parentElement?.querySelector<HTMLElement>(
                              ".property-unit-label",
                          )
                        : null,
                pxOnly = unitControl === "px-only",
                pxExisting = unitControl === "px-existing",
                unchanged =
                    unitControl === "static"
                        ? input.value === input.dataset.initialAmount &&
                          suffix?.textContent === input.dataset.initialUnit &&
                          String(suffix?.hidden) ===
                              input.dataset.initialUnitHidden
                        : unitControl === "true"
                          ? input.value === input.dataset.initialAmount &&
                            unit?.value === input.dataset.initialUnit
                          : pxOnly
                            ? input.value === input.dataset.initialAmount
                            : pxExisting
                              ? input.value.trim() ===
                                input.dataset.initialValue
                              : input.value.trim() ===
                                input.dataset.initialValue;
            if (unchanged) continue;
            const value = pxOnly
                ? input.value.trim()
                    ? input.value.trim() + "px"
                    : ""
                : pxExisting
                  ? input.value.trim()
                  : unitControl === "static"
                    ? suffix?.hidden
                        ? input.value.trim()
                        : input.value.trim()
                          ? input.value.trim() + suffix?.textContent
                          : ""
                    : unit
                      ? unit.value === "custom"
                          ? input.value.trim()
                          : [
                                  "auto",
                                  "normal",
                                  "min-content",
                                  "max-content",
                                  "fit-content",
                                  "inherit",
                                  "initial",
                                  "unset",
                              ].includes(unit.value)
                            ? unit.value
                            : input.value.trim()
                              ? input.value.trim() + unit.value
                              : ""
                      : input.value.trim();
            {
                if (
                    value &&
                    !CSS.supports(key, value.replace(/\s*!important\s*$/, ""))
                ) {
                    $("project-error").textContent =
                        "Invalid CSS value for " + key;
                    return false;
                }
                if (value)
                    style.setProperty(
                        key,
                        value.replace(/\s*!important\s*$/, ""),
                        /!important\s*$/.test(value)
                            ? "important"
                            : oldStyle.getPropertyPriority(key),
                    );
                else style.removeProperty(key);
            }
        }
        const borderWidth = style.getPropertyValue("border-width");
        const renderedStyle = computedStyleFor(el);
        if (
            borderWidth &&
            Number.parseFloat(borderWidth) > 0 &&
            renderedStyle?.borderStyle === "none"
        )
            style.setProperty("border-style", "solid");
        const classes = $("property-fields")
            .querySelector<HTMLInputElement>('[data-property-type="class"]')!
            .value.trim();
        if (!classes) {
            $("project-error").textContent =
                "Give the element at least one class name.";
            return false;
        }
        const known = new Set([
            "class",
            "style",
            "href",
            ...attributeNames,
            ...linkNames,
        ]);
        if (attrs && attributesInput)
            for (const attr of [...el.attributes])
                if (!known.has(attr.name) && !/^on/i.test(attr.name))
                    el.removeAttribute(attr.name);
        el.className = classes;
        for (const input of $(
            "property-fields",
        ).querySelectorAll<PropertyControl>(
            '[data-property-type="attribute"]',
        )) {
            const key = input.dataset.propertyKey!;
            if (input.value)
                el.setAttribute(
                    key,
                    [
                        "autofocus",
                        "inert",
                        "itemscope",
                        "hidden",
                        "download",
                    ].includes(key) && input.value === "true"
                        ? ""
                        : input.value,
                );
            else el.removeAttribute(key);
        }
        if (attrs && attributesInput)
            for (const [key, value] of Object.entries(attrs))
                el.setAttribute(key, value);
        el.removeAttribute("style");
        writeStyle(el, style);
        return true;
    }
    function parseExtraAttributes(value: string) {
        try {
            const attrs: unknown = JSON.parse(value);
            if (!attrs || Array.isArray(attrs) || typeof attrs !== "object")
                return null;
            for (const [key, attributeValue] of Object.entries(attrs)) {
                if (
                    !/^[a-zA-Z_][\w.:-]*$/.test(key) ||
                    /^on/i.test(key) ||
                    ["style", "class", "href"].includes(key) ||
                    typeof attributeValue !== "string"
                )
                    return null;
            }
            return attrs as Record<string, string>;
        } catch {
            return null;
        }
    }
    // Indent structural markup while preserving mixed text and
    // raw-content elements.
    function serialize() {
        const indent = " ".repeat(workspace.snapshot().indentSize);
        // Add indentation only to structural, element-only blocks.
        // Preserve mixed text,
        // inline spacing, preformatted content, scripts, and CSS
        // verbatim.
        const blocks = new Set([
            "HTML",
            "HEAD",
            "BODY",
            "DIV",
            "MAIN",
            "SECTION",
            "ARTICLE",
            "HEADER",
            "FOOTER",
            "NAV",
            "ASIDE",
            "UL",
            "OL",
            "TABLE",
            "TBODY",
            "THEAD",
            "TR",
            "FORM",
        ]);
        function format(el: Element, depth: number): string {
            if (
                !blocks.has(el.tagName) ||
                [...el.childNodes].some(
                    (n) => n.nodeType === 3 && n.textContent?.trim(),
                )
            )
                return el.outerHTML;
            if (
                el.children.length > 1 &&
                [...el.children].every((child) =>
                    ["SPAN", "A", "STRONG", "EM", "B", "I"].includes(
                        child.tagName,
                    ),
                )
            )
                return el.outerHTML;
            const shell = (el.cloneNode(false) as Element).outerHTML;
            const open = shell.slice(0, shell.indexOf(">") + 1);
            const parts = [...el.childNodes]
                .filter((n) => n.nodeType !== 3 || n.textContent?.trim())
                .map(
                    (n) =>
                        indent.repeat(depth + 1) +
                        (n.nodeType === 1
                            ? format(n as Element, depth + 1)
                            : "<!--" + n.textContent + "-->"),
                );
            return (
                open +
                (parts.length
                    ? "\n" + parts.join("\n") + "\n" + indent.repeat(depth)
                    : "") +
                "</" +
                el.localName +
                ">"
            );
        }
        const doctype = model!.doctype
            ? new XMLSerializer().serializeToString(model!.doctype!) + "\n"
            : "<!DOCTYPE html>\n";
        return doctype + format(model!.documentElement, 0) + "\n";
    }
    // Save HTML and CSS together using expected-source conflict guards.
    function commit() {
        if (!model || !fileId) return;
        for (const el of elements) {
            ensureClass(el);
            if (el.hasAttribute("style")) {
                writeStyle(el, styleFor(el));
                el.removeAttribute("style");
            }
        }
        const file = workspace
            .snapshot()
            .files.find((item) => item.id === fileId);
        if (!file) return;
        const base = file.name.split("/").slice(0, -1),
            target = cssName.split("/");
        while (base.length && target.length && base[0] === target[0]) {
            base.shift();
            target.shift();
        }
        const href = [...base.map(() => ".."), ...target]
            .map((part) => (part === ".." ? part : encodeURIComponent(part)))
            .join("/");
        if (
            ![...model.querySelectorAll('link[rel="stylesheet"]')].some(
                (link) => link.getAttribute("href") === href,
            )
        ) {
            const link = model.createElement("link");
            link.rel = "stylesheet";
            link.setAttribute("href", href);
            model.head.append(link);
        }
        cssDraft = cssDraft.replace(
            /\s*\/\* Parent boundaries \*\/\s*body\s*\{\s*overflow-x:\s*clip;\s*\}\s*body\s*\*\s*\{[^}]*\}\s*/g,
            "\n",
        );
        const content = serialize();
        writing = true;
        const okay = workspace.updatePage(
            fileId,
            content,
            source,
            cssName,
            cssDraft,
            cssSource,
        );
        writing = false;
        if (!okay) {
            message(
                "The file changed or is unavailable. Refreshing before another edit.",
            );
            refresh(true);
            return;
        }
        source = content;
        cssSource = cssDraft;
        signature = "";
        const restoreCanvasFocus = document.activeElement === frame;
        refresh(true);
        if (restoreCanvasFocus) frame.focus();
    }
    // Run a visual edit through the shared commit and refresh path.
    function mutate(action: () => void) {
        if (!model || workspace.snapshot().blocked) return;
        action();
        commit();
    }
    let movementDirty = false;
    let movementAdornmentTimer = 0;
    let hideMovementAdornments = false;
    let pointerMoving = false;
    const movementKeys = new Set<string>();
    function finishArrowMovement(event?: KeyboardEvent) {
        if (!movementKeys.size && !hideMovementAdornments) return;
        if (event && !movementKeys.has(event.key)) return;
        if (event) movementKeys.delete(event.key);
        else movementKeys.clear();
        if (movementKeys.size) return;
        window.clearTimeout(movementAdornmentTimer);
        movementAdornmentTimer = window.setTimeout(() => {
            movementAdornmentTimer = 0;
            hideMovementAdornments = false;
            flushMovement();
            decorate();
        }, 100);
    }
    const movementTargets = new WeakMap<
        HTMLElement,
        { left: number; top: number }
    >();
    function moveSelectedWithArrow(event: KeyboardEvent) {
        const directions: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
        };
        const direction = directions[event.key];
        if (
            !direction ||
            event.defaultPrevented ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            event.isComposing ||
            preview ||
            pageSelected ||
            selected < 0 ||
            $("project-view").hidden ||
            workspace.snapshot().blocked ||
            document.querySelector("dialog[open]")
        )
            return;
        const eventTarget = event.target as Element | null;
        if (
            eventTarget?.closest(
                "input, textarea, select, [contenteditable='true']",
            )
        )
            return;
        // Blocked moves are still editor commands. Otherwise the browser
        // scrolls the preview when the element reaches a sibling or edge.
        event.preventDefault();
        const el = elements[selected];
        const rendered = frame.contentDocument?.querySelector<HTMLElement>(
            `[data-workspace-element="${selected}"]`,
        );
        const parent = rendered?.parentElement;
        const frameDoc = frame.contentDocument;
        const frameWindow = frame.contentWindow;
        if (!el || !rendered || !parent || !frameDoc || !frameWindow) return;

        const rect = rendered.getBoundingClientRect();
        const computed = frameWindow.getComputedStyle(rendered);
        const target = movementTargets.get(rendered) ?? {
            left:
                computed.position === "static"
                    ? 0
                    : Number.parseFloat(computed.left) || 0,
            top:
                computed.position === "static"
                    ? 0
                    : Number.parseFloat(computed.top) || 0,
        };
        const liveLeft = Number.parseFloat(computed.left) || 0;
        const liveTop = Number.parseFloat(computed.top) || 0;
        // A held arrow key can issue another move before the CSS transition
        // reaches its previous destination. Test collision and bounds against
        // that destination, not the interpolated frame currently on screen.
        const currentRect = movementTargets.has(rendered)
            ? {
                  left: rect.left + target.left - liveLeft,
                  right: rect.right + target.left - liveLeft,
                  top: rect.top + target.top - liveTop,
                  bottom: rect.bottom + target.top - liveTop,
              }
            : rect;
        const parentRect = parent.getBoundingClientRect();
        // Allow a child to occupy its parent's padding, while keeping it inside
        // the parent's inner border edge.
        const leftBound = parentRect.left + parent.clientLeft;
        const rightBound =
            parentRect.left + parent.clientLeft + parent.clientWidth;
        const step = event.shiftKey ? 32 : 8;
        let dx = direction[0] * step;
        let dy = direction[1] * step;
        dx =
            dx > 0
                ? Math.max(0, Math.min(dx, rightBound - currentRect.right))
                : Math.min(0, Math.max(dx, leftBound - currentRect.left));
        // Keep vertical arrow movement recoverable even when an element is
        // already outside its parent's measured height. A parent can shrink
        // to its in-flow content after a refresh, making the old top/bottom
        // clamp return zero and trap the element there.
        if (!dx && !dy) return;
        const oldLeft = target.left;
        const oldTop = target.top;
        movementTargets.set(rendered, {
            left: oldLeft + dx,
            top: oldTop + dy,
        });
        const position =
            computed.position === "static" ? "relative" : computed.position;
        const nextStackingOrder = [...parent.children]
            .filter((sibling) => sibling !== rendered)
            .reduce((highest, sibling) => {
                const value = Number.parseInt(
                    frameWindow.getComputedStyle(sibling).zIndex,
                    10,
                );
                return Number.isFinite(value)
                    ? Math.max(highest, value)
                    : highest;
            }, 0);
        rendered.style.transition = "left 70ms ease-out, top 70ms ease-out";
        for (const node of [el, rendered]) {
            node.style.setProperty("position", position, "important");
            node.style.setProperty(
                "z-index",
                String(nextStackingOrder + 1),
                "important",
            );
            node.style.setProperty("left", oldLeft + dx + "px", "important");
            node.style.setProperty("top", oldTop + dy + "px", "important");
        }
        movementKeys.add(event.key);
        hideMovementAdornments = true;
        window.clearTimeout(movementAdornmentTimer);
        decorate();
        // Save on release, never during the OS key-repeat delay: committing
        // replaces the iframe and loses the held key's focus and keyup event.
        movementDirty = true;
    }
    function flushMovement() {
        if (!movementDirty) return;
        movementDirty = false;
        commit();
    }
    frame.addEventListener("blur", () => finishArrowMovement());
    window.addEventListener("blur", () => finishArrowMovement());
    document.addEventListener("keyup", finishArrowMovement);
    // Refreshing the iframe after committing an arrow move can leave focus on
    // the host page even though the selected canvas element remains selected.
    // Keep movement available from the host document in that state too.
    document.addEventListener("keydown", moveSelectedWithArrow);
    let suppressCanvasClick = false;
    function beginCanvasDrag(event: PointerEvent) {
        if (
            event.button !== 0 ||
            event.defaultPrevented ||
            preview ||
            workspace.snapshot().blocked ||
            document.querySelector("dialog[open]")
        )
            return;
        const targetNode = event.target as Node | null;
        const target =
            targetNode?.nodeType === 1
                ? (targetNode as Element)
                : targetNode?.parentElement || null;
        const hit =
            target ||
            frame.contentDocument?.elementFromPoint(
                event.clientX,
                event.clientY,
            ) ||
            null;
        const workspaceButton = hit?.closest<HTMLElement>(
            "[data-workspace-element]",
        );
        const isWorkspaceButton = workspaceButton?.tagName === "BUTTON";
        if (
            hit?.closest(
                "input, textarea, select, button, [contenteditable='true']",
            ) &&
            !isWorkspaceButton
        )
            return;
        const isOverlayDragHandle = !!target?.closest(
            "[data-editor-drag-handle]",
        );
        let rendered = hit?.closest<HTMLElement>("[data-workspace-element]");
        if (!rendered && isOverlayDragHandle)
            rendered = frame.contentDocument?.querySelector<HTMLElement>(
                `[data-workspace-element="${selected}"]`,
            );
        // Select the deepest editable element hit by the pointer. Containers
        // remain selectable from their empty area and outline; clicking a
        // child must never redirect selection to its ancestor.
        if (
            !rendered ||
            (target?.closest("[data-editor-overlay]") && !isOverlayDragHandle)
        )
            return;
        const index = Number(rendered.dataset.workspaceElement);
        const element = elements[index];
        if (
            !element ||
            (voids.has(element.tagName) && element.tagName !== "IMG")
        )
            return;
        try {
            rendered.setPointerCapture(event.pointerId);
        } catch {
            /* Document listeners still handle the drag. */
        }
        const startRect = rendered.getBoundingClientRect();
        const startX = event.clientX,
            startY = event.clientY;
        const grabX = startX - startRect.left,
            grabY = startY - startRect.top;
        let dragging = false;
        const oldStyle = rendered.getAttribute("style");
        const doc = rendered.ownerDocument;
        const alignmentEnabled = workspace.snapshot().settings.dragAlignment;
        const dragWidth = startRect.width;
        let flowPlaceholder: HTMLElement | null = null;
        let pendingMove: PointerEvent | null = null;
        let moveFrame = 0;
        let guides: HTMLDivElement | null = null;
        const destinationAt = (x: number, y: number, keepParent: boolean) => {
            if (keepParent) return element.parentElement || model!.body;
            let hit = doc.elementFromPoint(x, y);
            while (hit && hit !== doc.body) {
                const marker = hit.closest<HTMLElement>(
                    "[data-workspace-element]",
                );
                if (!marker) break;
                const candidate =
                    elements[Number(marker.dataset.workspaceElement)];
                if (
                    candidate &&
                    candidate !== element &&
                    !element.contains(candidate) &&
                    containers.has(candidate.tagName)
                )
                    return candidate;
                hit = marker.parentElement;
            }
            return model!.body;
        };
        const renderedFor = (sourceElement: HTMLElement) =>
            sourceElement === model!.body
                ? doc.body
                : doc.querySelector<HTMLElement>(
                      `[data-workspace-element="${elements.indexOf(sourceElement)}"]`,
                  );
        const showGuides = (x: number, y: number, move: PointerEvent) => {
            guides?.replaceChildren();
            if (!guides) return { x, y };
            const destination = destinationAt(
                move.clientX,
                move.clientY,
                move.altKey,
            );
            const parent = renderedFor(destination);
            if (!parent || parent === rendered || rendered.contains(parent))
                return { x, y };
            const parentRect = parent.getBoundingClientRect();
            const left = parentRect.left + parent.clientLeft;
            const top = parentRect.top + parent.clientTop;
            const right = left + parent.clientWidth;
            const bottom = top + parent.clientHeight;
            const targetOutline = doc.createElement("div");
            targetOutline.style.cssText = `position:fixed;left:${parentRect.left}px;top:${parentRect.top}px;width:${parentRect.width}px;height:${parentRect.height}px;box-sizing:border-box;border:1px solid rgba(49,120,212,.55);background:rgba(49,120,212,.035)`;
            guides!.append(targetOutline);
            if (!alignmentEnabled) return { x, y };
            type SnapOption = { position: number; guide: number };
            const xOptions: SnapOption[] = [
                { position: left, guide: left },
                { position: right - dragWidth, guide: right },
            ];
            const yOptions: SnapOption[] = [
                { position: top, guide: top },
                { position: bottom - startRect.height, guide: bottom },
            ];
            for (const sibling of [...parent.children]) {
                if (
                    sibling === rendered ||
                    sibling.hasAttribute("data-editor-overlay") ||
                    !sibling.hasAttribute("data-workspace-element")
                )
                    continue;
                const box = sibling.getBoundingClientRect();
                xOptions.push(
                    { position: box.left, guide: box.left },
                    { position: box.right - dragWidth, guide: box.right },
                    {
                        position: (box.left + box.right - dragWidth) / 2,
                        guide: (box.left + box.right) / 2,
                    },
                    { position: box.right, guide: box.right },
                    {
                        position: box.left - dragWidth,
                        guide: box.left,
                    },
                );
                yOptions.push(
                    { position: box.top, guide: box.top },
                    {
                        position: box.bottom - startRect.height,
                        guide: box.bottom,
                    },
                    {
                        position:
                            (box.top + box.bottom - startRect.height) / 2,
                        guide: (box.top + box.bottom) / 2,
                    },
                    { position: box.bottom, guide: box.bottom },
                    {
                        position: box.top - startRect.height,
                        guide: box.top,
                    },
                );
            }
            // Give alignment a forgiving magnetic area. Once a candidate is
            // within reach, the dragged edge settles onto the guide instead
            // of requiring pixel-perfect placement.
            const nearest = (value: number, options: SnapOption[]) =>
                options.reduce<SnapOption | null>(
                    (best, candidate) =>
                        Math.abs(candidate.position - value) <= 12 &&
                        (best === null ||
                            Math.abs(candidate.position - value) <
                                Math.abs(best.position - value))
                            ? candidate
                            : best,
                    null,
                );
            const snapX = nearest(x, xOptions);
            const snapY = nearest(y, yOptions);
            const guide = (vertical: boolean, position: number) => {
                const line = doc.createElement("div");
                line.style.cssText = vertical
                    ? `position:absolute;left:${position}px;top:${top}px;height:${bottom - top}px;border-left:1px dashed #3178d4`
                    : `position:absolute;left:${left}px;top:${position}px;width:${right - left}px;border-top:1px dashed #3178d4`;
                guides!.append(line);
            };
            if (snapX) guide(true, snapX.guide);
            if (snapY) guide(false, snapY.guide);
            return { x: snapX?.position ?? x, y: snapY?.position ?? y };
        };
        const updateDrag = (move: PointerEvent) => {
            if (
                !dragging &&
                Math.hypot(move.clientX - startX, move.clientY - startY) < 4
            )
                return;
            if (!dragging) {
                dragging = true;
                pointerMoving = true;
                decorate();
                // Keep the old layout slot while the real element follows the
                // pointer. Without this, removing a paragraph from normal flow
                // makes its siblings jump under the pointer and changes the
                // drop target throughout the drag.
                const computed = doc.defaultView?.getComputedStyle(rendered);
                if (
                    computed &&
                    computed.position !== "absolute" &&
                    computed.position !== "fixed"
                ) {
                    flowPlaceholder = rendered.cloneNode(false) as HTMLElement;
                    flowPlaceholder.removeAttribute("id");
                    flowPlaceholder.removeAttribute("data-workspace-element");
                    flowPlaceholder.setAttribute("aria-hidden", "true");
                    flowPlaceholder.style.setProperty(
                        "position",
                        "static",
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "inset",
                        "auto",
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "transform",
                        "none",
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "visibility",
                        "hidden",
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "pointer-events",
                        "none",
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "outline",
                        "0",
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "box-sizing",
                        "border-box",
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "display",
                        computed.display === "inline"
                            ? "inline-block"
                            : computed.display,
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "width",
                        `${startRect.width}px`,
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "height",
                        `${startRect.height}px`,
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "margin",
                        computed.margin,
                        "important",
                    );
                    flowPlaceholder.style.setProperty(
                        "vertical-align",
                        computed.verticalAlign,
                        "important",
                    );
                    rendered.parentNode?.insertBefore(
                        flowPlaceholder,
                        rendered,
                    );
                }
                rendered.style.setProperty("position", "fixed", "important");
                rendered.style.setProperty(
                    "left",
                    startRect.left + "px",
                    "important",
                );
                rendered.style.setProperty(
                    "top",
                    startRect.top + "px",
                    "important",
                );
                rendered.style.setProperty(
                    "width",
                    dragWidth + "px",
                    "important",
                );
                rendered.style.setProperty(
                    "height",
                    startRect.height + "px",
                    "important",
                );
                rendered.style.setProperty("margin", "0", "important");
                rendered.style.setProperty(
                    "z-index",
                    "2147483646",
                    "important",
                );
                rendered.style.setProperty(
                    "pointer-events",
                    "none",
                    "important",
                );
                rendered.style.setProperty("transition", "none", "important");
                rendered.style.setProperty(
                    "box-sizing",
                    "border-box",
                    "important",
                );
                rendered.style.setProperty("opacity", ".82", "important");
                rendered.ownerDocument.body.style.cursor = "grabbing";
                guides = doc.createElement("div");
                guides.dataset.editorOverlay = "";
                guides.style.cssText =
                    "position:fixed;inset:0;pointer-events:none;z-index:2147483647";
                doc.body.append(guides);
            }
            const placement = showGuides(
                move.clientX - grabX,
                move.clientY - grabY,
                move,
            );
            rendered.style.setProperty(
                "left",
                placement.x + "px",
                "important",
            );
            rendered.style.setProperty("top", placement.y + "px", "important");
            move.preventDefault();
        };
        const onMove = (move: PointerEvent) => {
            pendingMove = move;
            if (moveFrame) return;
            moveFrame = window.requestAnimationFrame(() => {
                moveFrame = 0;
                const latest = pendingMove;
                pendingMove = null;
                if (latest) updateDrag(latest);
            });
        };
        const finish = (up: PointerEvent) => {
            if (moveFrame) window.cancelAnimationFrame(moveFrame);
            moveFrame = 0;
            pendingMove = null;
            updateDrag(up);
            rendered.ownerDocument.removeEventListener(
                "pointermove",
                onMove,
                true,
            );
            rendered.ownerDocument.removeEventListener(
                "pointerup",
                finish,
                true,
            );
            rendered.ownerDocument.removeEventListener(
                "pointercancel",
                cancel,
                true,
            );
            rendered.ownerDocument.body.style.cursor = "";
            guides?.remove();
            guides = null;
            if (!dragging) return;
            pointerMoving = false;
            suppressCanvasClick = true;
            window.setTimeout(() => {
                suppressCanvasClick = false;
            }, 2000);

            const frameWindow = doc.defaultView;
            const draggedRect = rendered.getBoundingClientRect();
            const destination = destinationAt(
                up.clientX,
                up.clientY,
                up.altKey,
            );
            const destinationRendered = renderedFor(destination);
            let accepted =
                !!frameWindow &&
                !!destinationRendered &&
                destination !== element &&
                !element.contains(destination);
            if (accepted && destinationRendered) {
                const parentRect = destinationRendered.getBoundingClientRect();
                const originX =
                    parentRect.left + destinationRendered.clientLeft;
                const originY = parentRect.top + destinationRendered.clientTop;
                const maxRight =
                    destinationRendered === doc.body
                        ? doc.documentElement.clientWidth
                        : originX + destinationRendered.clientWidth;
                const maxBottom =
                    destinationRendered === doc.body
                        ? Math.max(
                              doc.documentElement.clientHeight,
                              doc.body.scrollHeight,
                          )
                        : originY + destinationRendered.clientHeight;
                const availableWidth = maxRight - originX;
                const availableHeight = maxBottom - originY;
                if (
                    draggedRect.width > availableWidth ||
                    draggedRect.height > availableHeight
                )
                    accepted = false;
                const left = Math.round(
                    Math.max(
                        originX,
                        Math.min(
                            draggedRect.left,
                            maxRight - draggedRect.width,
                        ),
                    ) - originX,
                );
                const top = Math.round(
                    Math.max(
                        originY,
                        Math.min(
                            draggedRect.top,
                            maxBottom - draggedRect.height,
                        ),
                    ) - originY,
                );
                if (accepted && frameWindow) {
                    // Removing a normal-flow child makes its siblings move.
                    // Check the layout they will have after the drop, while
                    // keeping this preview separate from the source document.
                    const originalParent = rendered.parentNode;
                    const originalNext = rendered.nextSibling;
                    const draggedStyle = rendered.getAttribute("style");
                    const destinationStyle =
                        destinationRendered.getAttribute("style");
                    try {
                        if (
                            frameWindow.getComputedStyle(destinationRendered)
                                .position === "static"
                        )
                            destinationRendered.style.setProperty(
                                "position",
                                "relative",
                                "important",
                            );
                        if (oldStyle === null)
                            rendered.removeAttribute("style");
                        else rendered.setAttribute("style", oldStyle);
                        rendered.style.setProperty(
                            "position",
                            "absolute",
                            "important",
                        );
                        rendered.style.setProperty(
                            "left",
                            left + "px",
                            "important",
                        );
                        rendered.style.setProperty(
                            "top",
                            top + "px",
                            "important",
                        );
                        rendered.style.setProperty(
                            "right",
                            "auto",
                            "important",
                        );
                        rendered.style.setProperty(
                            "bottom",
                            "auto",
                            "important",
                        );
                        rendered.style.setProperty("margin", "0", "important");
                        rendered.style.setProperty(
                            "width",
                            draggedRect.width + "px",
                            "important",
                        );
                        rendered.style.setProperty(
                            "height",
                            draggedRect.height + "px",
                            "important",
                        );
                        rendered.style.setProperty(
                            "box-sizing",
                            "border-box",
                            "important",
                        );
                        destinationRendered.append(rendered);
                    } finally {
                        originalParent?.insertBefore(rendered, originalNext);
                        if (draggedStyle === null)
                            rendered.removeAttribute("style");
                        else rendered.setAttribute("style", draggedStyle);
                        if (destinationStyle === null)
                            destinationRendered.removeAttribute("style");
                        else
                            destinationRendered.setAttribute(
                                "style",
                                destinationStyle,
                            );
                    }
                }
                if (accepted && frameWindow) {
                    mutate(() => {
                        if (destination !== model!.body) {
                            const parentStyle = styleFor(destination);
                            isolateEditableClass(destination);
                            const parentComputed =
                                frameWindow.getComputedStyle(
                                    destinationRendered,
                                );
                            if (parentComputed.position === "static")
                                parentStyle.position = "relative";
                            writeStyle(destination, parentStyle);
                        } else if (
                            frameWindow.getComputedStyle(doc.body).position ===
                            "static"
                        ) {
                            model!.body.style.position = "relative";
                        }
                        const style = styleFor(element);
                        isolateEditableClass(element);
                        // A moved item should sit above existing siblings at
                        // its destination. Users can still change this later
                        // through the normal z-index property.
                        const nextStackingOrder = [...destination.children]
                            .filter((sibling) => sibling !== element)
                            .reduce((highest, sibling) => {
                                const value = Number.parseInt(
                                    frameWindow.getComputedStyle(sibling)
                                        .zIndex,
                                    10,
                                );
                                return Number.isFinite(value)
                                    ? Math.max(highest, value)
                                    : highest;
                            }, 0);
                        style.setProperty("position", "absolute", "important");
                        style.setProperty(
                            "z-index",
                            String(nextStackingOrder + 1),
                            "important",
                        );
                        style.setProperty("left", left + "px", "important");
                        style.setProperty("top", top + "px", "important");
                        style.setProperty("right", "auto", "important");
                        style.setProperty("bottom", "auto", "important");
                        style.setProperty("margin", "0", "important");
                        style.setProperty(
                            "width",
                            draggedRect.width + "px",
                            "important",
                        );
                        style.setProperty(
                            "height",
                            draggedRect.height + "px",
                            "important",
                        );
                        style.setProperty(
                            "box-sizing",
                            "border-box",
                            "important",
                        );
                        writeStyle(element, style);
                        destination.append(element);
                        elements = [
                            ...model!.body.querySelectorAll<HTMLElement>("*"),
                        ].filter(editable);
                        selected = elements.indexOf(element);
                    });
                }
            }
            if (!accepted) {
                flowPlaceholder?.remove();
                if (oldStyle === null) rendered.removeAttribute("style");
                else rendered.setAttribute("style", oldStyle);
                decorate();
                select(index);
            } else {
                flowPlaceholder?.remove();
            }
            up.preventDefault();
        };
        const cancel = () => {
            if (moveFrame) window.cancelAnimationFrame(moveFrame);
            moveFrame = 0;
            pendingMove = null;
            rendered.ownerDocument.removeEventListener(
                "pointermove",
                onMove,
                true,
            );
            rendered.ownerDocument.removeEventListener(
                "pointerup",
                finish,
                true,
            );
            rendered.ownerDocument.removeEventListener(
                "pointercancel",
                cancel,
                true,
            );
            rendered.ownerDocument.body.style.cursor = "";
            guides?.remove();
            guides = null;
            if (dragging) {
                pointerMoving = false;
                flowPlaceholder?.remove();
                if (oldStyle === null) rendered.removeAttribute("style");
                else rendered.setAttribute("style", oldStyle);
                decorate();
                select(index);
            }
        };
        rendered.ownerDocument.addEventListener("pointermove", onMove, true);
        rendered.ownerDocument.addEventListener("pointerup", finish, true);
        rendered.ownerDocument.addEventListener("pointercancel", cancel, true);
    }
    let copiedElement: HTMLElement | null = null;
    let copiedSource: HTMLElement | null = null;
    function copyPasteShortcut(event: KeyboardEvent) {
        const key = event.key.toLowerCase();
        if (
            (!event.ctrlKey && !event.metaKey) ||
            (key !== "c" && key !== "v") ||
            event.defaultPrevented ||
            event.isComposing ||
            preview ||
            $("project-view").hidden ||
            workspace.snapshot().blocked ||
            document.querySelector("dialog[open]")
        )
            return;
        const target = event.target as Element | null;
        if (
            target?.closest(
                "input, textarea, select, [contenteditable='true']",
            )
        )
            return;
        if (key === "c") {
            const current = elements[selected];
            if (!current || pageSelected) return;
            copiedElement = current.cloneNode(true) as HTMLElement;
            for (const node of [
                copiedElement,
                ...copiedElement.querySelectorAll<HTMLElement>("*"),
            ])
                node.style.cssText = copyStyle(node).cssText;
            copiedSource = current;
            event.preventDefault();
            return;
        }
        if (!copiedElement || !model) return;
        event.preventDefault();
        const copy = copiedElement.cloneNode(true) as HTMLElement;
        const renderDoc = frame.contentDocument;
        const originalRendered =
            copiedSource && renderDoc
                ? renderDoc.querySelector<HTMLElement>(
                      `[data-workspace-element="${elements.indexOf(copiedSource)}"]`,
                  )
                : null;
        const originalRect = originalRendered?.getBoundingClientRect();
        mutate(() => {
            const current = elements[selected];
            const destination =
                current &&
                current !== copiedSource &&
                containers.has(current.tagName)
                    ? current
                    : current?.parentElement || model!.body;
            const destinationIndex = elements.indexOf(destination);
            const destinationRendered =
                destination === model!.body
                    ? renderDoc?.body
                    : renderDoc?.querySelector<HTMLElement>(
                          `[data-workspace-element="${destinationIndex}"]`,
                      );
            if (current && destination === current) current.append(copy);
            else if (current?.parentElement) current.after(copy);
            else destination.append(copy);
            const copies = [copy, ...copy.querySelectorAll<HTMLElement>("*")];
            const copiedIds = new Map<string, string>();
            for (const node of copies) {
                const oldClasses = [...node.classList];
                const previousStyle = node.style.cssText;
                ensureFreshClass(node);
                node.classList.add(
                    ...oldClasses.filter((name) => !isElementClass(name)),
                );
                node.style.cssText = previousStyle;
                if (node === copy) {
                    node.style.setProperty(
                        "position",
                        "absolute",
                        "important",
                    );
                    node.style.setProperty("inset", "auto", "important");
                    for (const property of ["left", "right", "top", "bottom"])
                        node.style.setProperty(property, "auto", "important");
                    node.style.setProperty("margin", "0", "important");
                    node.style.setProperty("transform", "none", "important");
                    node.style.setProperty("translate", "none", "important");
                    node.style.setProperty("float", "none", "important");
                    node.style.setProperty(
                        "box-sizing",
                        "border-box",
                        "important",
                    );
                    if (originalRect && destinationRendered && renderDoc) {
                        const frameWindow = renderDoc.defaultView;
                        const parentRect =
                            destinationRendered.getBoundingClientRect();
                        const originX =
                            parentRect.left + destinationRendered.clientLeft;
                        const originY =
                            parentRect.top + destinationRendered.clientTop;
                        const isBody = destination === model!.body;
                        const maxWidth = isBody
                            ? renderDoc.documentElement.clientWidth
                            : destinationRendered.clientWidth;
                        const width = Math.min(originalRect.width, maxWidth);
                        const height = originalRect.height;
                        const blockers = [...destinationRendered.children]
                            .filter((child) =>
                                child.hasAttribute("data-workspace-element"),
                            )
                            .map((child) => child.getBoundingClientRect());
                        const candidates: Array<{
                            left: number;
                            top: number;
                        }> = [
                            {
                                left: originalRect.right - originX + 12,
                                top: originalRect.top - originY,
                            },
                            {
                                left: originalRect.left - originX,
                                top: originalRect.bottom - originY + 12,
                            },
                            ...blockers.flatMap((rect) => [
                                {
                                    left: rect.right - originX + 12,
                                    top: rect.top - originY,
                                },
                                {
                                    left: rect.left - originX,
                                    top: rect.bottom - originY + 12,
                                },
                            ]),
                            { left: 0, top: 0 },
                        ];
                        const maxHeight = isBody
                            ? Number.POSITIVE_INFINITY
                            : destinationRendered.clientHeight;
                        const placed = candidates
                            .filter(
                                ({ left, top }) =>
                                    left >= 0 &&
                                    top >= 0 &&
                                    left + width <= maxWidth &&
                                    top + height <= maxHeight &&
                                    blockers.every(
                                        (rect) =>
                                            originX + left >= rect.right ||
                                            originX + left + width <=
                                                rect.left ||
                                            originY + top >= rect.bottom ||
                                            originY + top + height <= rect.top,
                                    ),
                            )
                            .sort(
                                (a, b) =>
                                    Math.abs(
                                        a.left - (originalRect.left - originX),
                                    ) +
                                    Math.abs(
                                        a.top - (originalRect.top - originY),
                                    ) -
                                    (Math.abs(
                                        b.left - (originalRect.left - originX),
                                    ) +
                                        Math.abs(
                                            b.top -
                                                (originalRect.top - originY),
                                        )),
                            )[0];
                        const fallbackTop =
                            blockers.reduce(
                                (bottom, rect) =>
                                    Math.max(bottom, rect.bottom - originY),
                                originalRect.bottom - originY,
                            ) + 12;
                        node.style.setProperty(
                            "left",
                            `${placed?.left ?? 0}px`,
                            "important",
                        );
                        node.style.setProperty(
                            "top",
                            `${placed?.top ?? fallbackTop}px`,
                            "important",
                        );
                        node.style.setProperty(
                            "width",
                            `${width}px`,
                            "important",
                        );
                        node.style.setProperty(
                            "height",
                            `${height}px`,
                            "important",
                        );
                        if (
                            frameWindow?.getComputedStyle(destinationRendered)
                                .position === "static"
                        ) {
                            const parentStyle = styleFor(destination);
                            parentStyle.setProperty(
                                "position",
                                "relative",
                                "important",
                            );
                            writeStyle(destination, parentStyle);
                        }
                    }
                }
                const oldId = node.id;
                if (oldId) {
                    let newId = oldId + "-copy";
                    let suffix = 2;
                    while (model!.querySelector("#" + CSS.escape(newId)))
                        newId = oldId + "-copy-" + suffix++;
                    copiedIds.set(oldId, newId);
                    node.id = newId;
                }
            }
            for (const node of copies) {
                for (const attr of [
                    "for",
                    "aria-labelledby",
                    "aria-describedby",
                    "aria-controls",
                    "aria-owns",
                ]) {
                    const value = node.getAttribute(attr);
                    if (value)
                        node.setAttribute(
                            attr,
                            value
                                .split(/\s+/)
                                .map((part) => copiedIds.get(part) || part)
                                .join(" "),
                        );
                }
                const href = node.getAttribute("href");
                if (href?.startsWith("#") && copiedIds.has(href.slice(1)))
                    node.setAttribute(
                        "href",
                        "#" + copiedIds.get(href.slice(1)),
                    );
            }
            elements = [
                ...model!.body.querySelectorAll<HTMLElement>("*"),
            ].filter(editable);
            selected = elements.indexOf(copy);
            pageSelected = false;
        });
    }
    // Insert a supported palette element into the chosen container.
    function add(tag: string, parent: HTMLElement | null) {
        const el = model!.createElement(tag);
        ensureFreshClass(el);
        // Palette additions are new elements, not copies of the last element
        // of this tag. Give each one a clean positioning baseline so CSS from
        // an earlier instance cannot make it sit on top of its siblings.
        const style = el.style;
        style.setProperty("position", "static", "important");
        style.setProperty("inset", "auto", "important");
        style.setProperty("transform", "none", "important");
        style.setProperty("float", "none", "important");
        style.setProperty("z-index", "auto", "important");
        style.setProperty("margin", "0", "important");
        style.setProperty("box-sizing", "border-box", "important");
        if (tag === "div") {
            style.setProperty("display", "block", "important");
            style.setProperty("min-height", "40px", "important");
            style.setProperty("padding", "16px", "important");
        } else if (tag === "p") el.textContent = "Your paragraph";
        else if (tag === "a") el.textContent = "Your link";
        else if (tag === "button") {
            el.textContent = "Button";
            el.setAttribute("type", "button");
            style.setProperty("display", "inline-block", "important");
            style.setProperty("min-height", "36px", "important");
            style.setProperty("padding", "8px 14px", "important");
            style.setProperty("border", "1px solid #3158b8", "important");
            style.setProperty("border-radius", "6px", "important");
            style.setProperty("background-color", "#3158b8", "important");
            style.setProperty("color", "#fff", "important");
            style.setProperty("font", "inherit", "important");
            style.setProperty("cursor", "pointer", "important");
        } else if (tag === "img") {
            const placeholder = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#e6efff"/><stop offset="1" stop-color="#f8fbff"/></linearGradient></defs><rect width="320" height="220" rx="12" fill="url(#sky)"/><circle cx="242" cy="67" r="25" fill="#f7bf58"/><path d="M0 172 90 80l76 80 44-45 110 92v13H0Z" fill="#9cb5d8"/><path d="m104 94 62 66 44-45 58 49-20 31H72Z" fill="#6f8eb9"/><path d="m0 184 68-55 56 44 54-33 82 60v20H0Z" fill="#c4d2e5"/><rect x="1" y="1" width="318" height="218" rx="11" fill="none" stroke="#8ba2c3" stroke-width="2"/></svg>`;
            el.setAttribute(
                "src",
                "data:image/svg+xml;charset=utf-8," +
                    encodeURIComponent(placeholder),
            );
            el.setAttribute(
                "alt",
                "Image placeholder — replace with your image",
            );
            style.setProperty("display", "block", "important");
            style.setProperty("width", "240px", "important");
            style.setProperty("height", "160px", "important");
            style.setProperty("min-width", "128px", "important");
            style.setProperty("min-height", "96px", "important");
            style.setProperty("max-width", "100%", "important");
            style.setProperty("object-fit", "cover", "important");
            style.setProperty("border", "1px solid #9aabc3", "important");
        } else if (tag === "audio") {
            el.setAttribute("controls", "");
            el.setAttribute("preload", "metadata");
            el.setAttribute("src", silentAudioPlaceholder());
            el.setAttribute(
                "aria-label",
                "Audio placeholder — choose an audio file",
            );
            style.setProperty("display", "block", "important");
            style.setProperty("width", "320px", "important");
            style.setProperty("height", "54px", "important");
            style.setProperty("min-width", "180px", "important");
            style.setProperty("min-height", "54px", "important");
            style.setProperty("max-width", "100%", "important");
            style.setProperty("border", "1px solid #9aabc3", "important");
        } else if (tag === "video") {
            const poster = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#e8f0ff"/><stop offset="1" stop-color="#c6d5eb"/></linearGradient></defs><rect width="320" height="180" rx="10" fill="url(#bg)"/><circle cx="160" cy="90" r="28" fill="#fff" fill-opacity=".92"/><path d="M153 75v30l24-15z" fill="#536b95"/><rect x="1" y="1" width="318" height="178" rx="9" fill="none" stroke="#8ba2c3" stroke-width="2"/></svg>`;
            el.setAttribute("controls", "");
            el.setAttribute("preload", "metadata");
            el.setAttribute(
                "poster",
                `data:image/svg+xml;charset=utf-8,${encodeURIComponent(poster)}`,
            );
            el.setAttribute(
                "aria-label",
                "Video placeholder — choose a video file",
            );
            style.setProperty("display", "block", "important");
            style.setProperty("width", "320px", "important");
            style.setProperty("height", "180px", "important");
            style.setProperty("min-width", "160px", "important");
            style.setProperty("min-height", "90px", "important");
            style.setProperty("max-width", "100%", "important");
            style.setProperty("object-fit", "cover", "important");
            style.setProperty("border", "1px solid #9aabc3", "important");
        }
        writeStyle(el, style);
        if (tag === "a") el.setAttribute("href", "#");
        if (parent && containers.has(parent.tagName)) ensureParentFits(parent);
        (parent || model!.body).append(el);
        elements = [...model!.body.querySelectorAll<HTMLElement>("*")].filter(
            editable,
        );
        selected = elements.indexOf(el);
        pageSelected = false;
        return el;
    }
    // Let a fixed-height container grow when a new child needs more room.
    function ensureParentFits(parent: HTMLElement) {
        const style = styleFor(parent);
        style.minHeight = "max-content";
        writeStyle(parent, style);
    }
    // Build a sanitized render copy; original scripts and handlers stay
    // in Code.
    function renderFrame(files: WorkspaceFile[], name: string) {
        const clone = model!.cloneNode(true) as Document;
        // Editing markers exist only in the isolated render copy, never
        // in Code.
        const sourceAll = [...model!.body.querySelectorAll<HTMLElement>("*")];
        const cloneAll = [...clone.body.querySelectorAll<HTMLElement>("*")];
        sourceAll.forEach((el, i) => {
            const index = elements.indexOf(el);
            if (index >= 0)
                cloneAll[i].setAttribute(
                    "data-workspace-element",
                    String(index),
                );
        });
        clone
            .querySelectorAll(
                "script, iframe, object, embed, base, meta[http-equiv]",
            )
            .forEach((el) => el.remove());
        clone.querySelectorAll<HTMLElement>("*").forEach((el) => {
            for (const attr of [...el.attributes])
                if (/^on/i.test(attr.name)) el.removeAttribute(attr.name);
        });
        // Native image dragging captures the browser drag gesture and prevents
        // the canvas pointer handler from moving the selected image instead.
        clone.querySelectorAll<HTMLImageElement>("img").forEach((image) => {
            image.draggable = false;
            image.style.setProperty("box-sizing", "border-box", "important");
            image.style.setProperty("max-width", "100%", "important");
        });
        clone
            .querySelectorAll<HTMLMediaElement>("audio, video")
            .forEach((media) => {
                // Browser-native controls live in a shadow tree and consume pointer
                // input before the editor's canvas drag handler can see it. Keep
                // them in the authored model and preview, but remove them from the
                // isolated editing copy so the media surface and resize grips work.
                if (!preview) {
                    media.removeAttribute("controls");
                    media.controls = false;
                    media.draggable = false;
                }
                media.style.setProperty(
                    "box-sizing",
                    "border-box",
                    "important",
                );
                media.style.setProperty("max-width", "100%", "important");
            });
        clone.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
            try {
                const resolved = new URL(
                    link.getAttribute("href") || "",
                    "https://workspace.invalid/" + name,
                );
                const file =
                    resolved.origin === "https://workspace.invalid" &&
                    files.find(
                        (item) =>
                            item.name ===
                            decodeURIComponent(resolved.pathname.slice(1)),
                    );
                if (file) {
                    const style = clone.createElement("style");
                    style.textContent = file.content;
                    link.replaceWith(style);
                } else link.remove();
            } catch {
                link.remove();
            }
        });
        const policy = clone.createElement("meta");
        policy.httpEquiv = "Content-Security-Policy";
        policy.content =
            "default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'";
        clone.head.prepend(policy);
        if (!preview) {
            const style = clone.createElement("style");
            style.textContent =
                "[data-workspace-element]{outline:1px dashed #bdc6d3;outline-offset:-1px;user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab}video::-webkit-media-controls-enclosure,audio::-webkit-media-controls-enclosure{display:none!important}body{min-height:90vh} [data-workspace-element]:empty{min-width:24px;min-height:24px}";
            clone.head.append(style);
        }
        frame.srcdoc = "<!doctype html>" + clone.documentElement.outerHTML;
    }
    // Add selection overlays and pointer resize controls only to the
    // preview copy.
    let outlinedTarget: HTMLElement | null = null;
    let outlinedTargetOutline = {
        value: "",
        priority: "",
        offsetValue: "",
        offsetPriority: "",
    };
    function decorate() {
        const doc = frame.contentDocument;
        if (!doc) return;
        doc.querySelectorAll("[data-editor-overlay]").forEach((el) =>
            el.remove(),
        );
        // Keep the selection edge attached to the element itself. The old
        // fixed-position overlay was recreated at each arrow step, so it
        // stayed at the destination while the element animated toward it.
        if (outlinedTarget) {
            outlinedTarget.style.setProperty(
                "outline",
                outlinedTargetOutline.value,
                outlinedTargetOutline.priority,
            );
            outlinedTarget.style.setProperty(
                "outline-offset",
                outlinedTargetOutline.offsetValue,
                outlinedTargetOutline.offsetPriority,
            );
            outlinedTarget = null;
        }
        // Images retain a useful minimum size when selected. Do not impose a
        // parent-derived maximum: after a child is moved beyond its parent,
        // that maximum can collapse and make vertical resizing impossible.
        for (const image of doc.querySelectorAll<HTMLImageElement>(
            "img[data-workspace-element]",
        )) {
            const maxWidth = availableWithinParent(image, "width");
            image.style.setProperty("box-sizing", "border-box", "important");
            image.style.setProperty("max-width", `${maxWidth}px`, "important");
            image.style.setProperty(
                "min-width",
                `${Math.min(128, maxWidth)}px`,
                "important",
            );
            if (image.parentElement !== doc.body) {
                image.style.setProperty("min-height", "96px", "important");
            }
        }
        if (preview) return;
        if (pageSelected) {
            if (pointerMoving || hideMovementAdornments) return;
            const overlay = doc.createElement("div");
            overlay.dataset.editorOverlay = "";
            overlay.style.cssText =
                "position:fixed;inset:0;pointer-events:none;z-index:2147483647;border:2px solid #536b95;box-sizing:border-box";
            const badge = doc.createElement("span");
            badge.textContent = model?.title || "My page";
            badge.style.cssText =
                "position:absolute;top:0;left:0;background:rgba(83,107,149,.58);color:rgba(255,255,255,.88);font:12px monospace;padding:2px 5px";
            overlay.append(badge);
            doc.body.append(overlay);
            return;
        }
        if (selected < 0) return;
        const target = doc.querySelector<HTMLElement>(
            '[data-workspace-element="' + selected + '"]',
        );
        if (!target) return;
        outlinedTarget = target;
        outlinedTargetOutline = {
            value: target.style.getPropertyValue("outline"),
            priority: target.style.getPropertyPriority("outline"),
            offsetValue: target.style.getPropertyValue("outline-offset"),
            offsetPriority: target.style.getPropertyPriority("outline-offset"),
        };
        target.style.setProperty("outline", "2px solid #536b95", "important");
        target.style.setProperty("outline-offset", "-1px", "important");
        // Omit the controls entirely so redraws cannot bring them back during
        // either keyboard movement or a pointer drag. Keep the attached outline.
        if (hideMovementAdornments || pointerMoving) return;
        const rect = target.getBoundingClientRect();
        const overlay = doc.createElement("div");
        overlay.dataset.editorOverlay = "";
        overlay.style.cssText =
            "position:fixed;inset:0;width:100vw;height:100vh;contain:none!important;overflow:visible!important;max-width:none!important;pointer-events:none;z-index:2147483647;border:0;box-sizing:border-box";
        const clampControl = (value: number, size: number, max: number) =>
            Math.max(0, Math.min(value - size / 2, Math.max(0, max - size)));
        const controlSize = 14;
        const cornerHandle = createResizeHandle(
            doc,
            "↘",
            "Resize width and height",
            "nwse-resize",
        );
        cornerHandle.style.cssText +=
            ";position:absolute;left:" +
            clampControl(
                rect.right,
                controlSize,
                doc.documentElement.clientWidth,
            ) +
            "px;top:" +
            clampControl(
                rect.bottom,
                controlSize,
                doc.documentElement.clientHeight,
            ) +
            "px";
        const widthHandle = createResizeHandle(
            doc,
            "→",
            "Resize width only",
            "ew-resize",
        );
        widthHandle.style.cssText +=
            ";position:absolute;left:" +
            clampControl(
                rect.right,
                controlSize,
                doc.documentElement.clientWidth,
            ) +
            "px;top:" +
            clampControl(
                rect.top,
                controlSize,
                doc.documentElement.clientHeight,
            ) +
            "px";
        const heightHandle = createResizeHandle(
            doc,
            "↓",
            "Resize height only",
            "ns-resize",
        );
        const visibleBottom = Math.min(
            rect.bottom,
            doc.documentElement.clientHeight - controlSize,
        );
        heightHandle.style.cssText +=
            ";position:absolute;left:" +
            clampControl(
                rect.left,
                controlSize,
                doc.documentElement.clientWidth,
            ) +
            "px;top:" +
            clampControl(
                visibleBottom + controlSize / 2,
                controlSize,
                doc.documentElement.clientHeight,
            ) +
            "px";
        const badge = doc.createElement("span");
        badge.dataset.editorDragHandle = "";
        badge.title = "Drag to move";
        badge.textContent = elementName(elements[selected]);
        const badgeWidth = badge.textContent.length * 7.2 + 10;
        const badgeTop = rect.top < 22 ? 2 : rect.top - 20;
        badge.style.cssText =
            "position:absolute;top:" +
            clampControl(badgeTop + 9, 18, doc.documentElement.clientHeight) +
            "px;left:" +
            clampControl(
                rect.left + badgeWidth / 2,
                badgeWidth,
                doc.documentElement.clientWidth,
            ) +
            "px" +
            ";display:block;width:max-content;min-width:max-content!important;max-width:none!important;box-sizing:content-box!important;overflow:visible!important;overflow-wrap:normal;white-space:nowrap;contain:none!important;background:rgba(83,107,149,.58);color:rgba(255,255,255,.88);font:12px monospace;padding:2px 5px;pointer-events:auto;cursor:grab;user-select:none";
        overlay.append(badge, cornerHandle, widthHandle, heightHandle);
        if (["IMG", "AUDIO", "VIDEO"].includes(target.tagName)) {
            const replace = doc.createElement("button");
            replace.type = "button";
            replace.innerHTML =
                '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2h8A1.5 1.5 0 0 1 20.5 9.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M3.5 10h17"/></svg>';
            const mediaName = target.localName;
            replace.setAttribute(
                "aria-label",
                `Choose ${mediaName} from device`,
            );
            replace.title = `Choose ${mediaName} from device`;
            replace.style.cssText =
                "position:absolute;top:6px;right:6px;width:30px;height:30px;display:grid;place-items:center;pointer-events:auto;border:1px solid rgba(83,107,149,.45);border-radius:7px;background:rgba(255,255,255,.94);color:#304767;padding:0;cursor:pointer;box-shadow:0 1px 3px rgba(20,35,60,.18)";
            replace.addEventListener("pointerdown", (event) =>
                event.stopPropagation(),
            );
            replace.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                const selectedElement = elements[selected];
                if (selectedElement.tagName === "IMG")
                    openImagePicker(selectedElement as HTMLImageElement);
                else openMediaPicker(selectedElement as HTMLMediaElement);
            });
            overlay.append(replace);
        }
        doc.body.append(overlay);
        const startResize = (
            handle: HTMLButtonElement,
            axis: "both" | "width" | "height",
        ) =>
            handle.addEventListener("pointerdown", (event) => {
                if (workspace.snapshot().blocked) return;
                event.preventDefault();
                event.stopPropagation();
                const pointerId = event.pointerId;
                try {
                    handle.setPointerCapture(pointerId);
                } catch {
                    // The document-level listeners below still track the drag
                    // if the browser refuses pointer capture in the iframe.
                }
                const startX = event.clientX,
                    startY = event.clientY,
                    element = elements[selected];
                // Keep the active grip in the DOM so pointer capture and the
                // document-level gesture listeners remain reliable, but hide
                // all resize arrows until this gesture finishes.
                for (const grip of [cornerHandle, widthHandle, heightHandle])
                    grip.style.visibility = "hidden";
                const maxWidth = availableWithinParent(target, "width");
                // Height remains editable even if the element has already
                // been moved outside its parent's current bounds. A bound
                // calculated from its current position can otherwise reduce
                // this value to almost zero and trap the element.
                const maxHeight = Number.POSITIVE_INFINITY;
                const minWidth = Math.min(
                    element.tagName === "IMG"
                        ? 128
                        : element.tagName === "VIDEO"
                          ? 160
                          : element.tagName === "AUDIO"
                            ? 180
                            : 24,
                    maxWidth,
                );
                const minHeight = Math.min(
                    element.tagName === "IMG"
                        ? 96
                        : element.tagName === "VIDEO"
                          ? 90
                          : element.tagName === "AUDIO"
                            ? 54
                            : 24,
                    maxHeight,
                );
                let width = rect.width,
                    height = rect.height;
                const move = (e: PointerEvent) => {
                    if (e.pointerId !== pointerId) return;
                    if (axis !== "height")
                        width = Math.max(
                            minWidth,
                            Math.min(
                                maxWidth,
                                Math.round(rect.width + e.clientX - startX),
                            ),
                        );
                    if (axis !== "width")
                        height = Math.max(
                            minHeight,
                            Math.min(
                                maxHeight,
                                Math.round(rect.height + e.clientY - startY),
                            ),
                        );
                    if (axis !== "height")
                        target.style.setProperty(
                            "width",
                            width + "px",
                            "important",
                        );
                    if (axis !== "width")
                        target.style.setProperty(
                            "height",
                            height + "px",
                            "important",
                        );
                    target.style.boxSizing = "border-box";
                    target.style.display = "block";
                };
                const cleanup = () => {
                    doc.removeEventListener("pointermove", move, true);
                    doc.removeEventListener("pointerup", finish, true);
                    doc.removeEventListener("pointercancel", cancel, true);
                };
                const finish = (e: PointerEvent) => {
                    if (e.pointerId !== pointerId) return;
                    cleanup();
                    for (const grip of [
                        cornerHandle,
                        widthHandle,
                        heightHandle,
                    ])
                        grip.style.visibility = "";
                    mutate(() => setSize(element, width, height));
                };
                const cancel = (e: PointerEvent) => {
                    if (e.pointerId !== pointerId) return;
                    cleanup();
                    for (const grip of [
                        cornerHandle,
                        widthHandle,
                        heightHandle,
                    ])
                        grip.style.visibility = "";
                    refresh(true);
                };
                doc.addEventListener("pointermove", move, true);
                doc.addEventListener("pointerup", finish, true);
                doc.addEventListener("pointercancel", cancel, true);
            });
        startResize(cornerHandle, "both");
        startResize(widthHandle, "width");
        startResize(heightHandle, "height");
    }
    // Create a compact, labelled resize grip for one or both axes.
    function createResizeHandle(
        doc: Document,
        symbol: string,
        label: string,
        cursor: string,
    ) {
        const handle = doc.createElement("button");
        handle.type = "button";
        handle.textContent = symbol;
        handle.setAttribute("aria-label", label);
        handle.style.cssText =
            "width:14px;height:14px;padding:0;border:1px solid #536b95;border-radius:3px;background:white;color:#304767;font:9px/12px sans-serif;cursor:" +
            cursor +
            ";pointer-events:auto!important;touch-action:none!important;user-select:none!important;position:relative;z-index:2147483647";
        return handle;
    }
    // Limit a resized border box to the parent's content box, accounting
    // for the child's margins and the parent's padding and border.
    function availableWithinParent(el: HTMLElement, axis: "width" | "height") {
        const parent = el.parentElement;
        const view = el.ownerDocument.defaultView;
        if (!parent || !view) return 1;
        const parentRect = parent.getBoundingClientRect();
        const elementRect = el.getBoundingClientRect();
        const parentStyle = view.getComputedStyle(parent);
        const elementStyle = view.getComputedStyle(el);
        const horizontal = axis === "width";
        const padding = Number.parseFloat(
            parentStyle[horizontal ? "paddingRight" : "paddingBottom"],
        );
        const margin = Number.parseFloat(
            elementStyle[horizontal ? "marginRight" : "marginBottom"],
        );
        const start = horizontal ? parentRect.left : parentRect.top;
        const clientEdge =
            start +
            (horizontal ? parent.clientLeft : parent.clientTop) +
            (horizontal ? parent.clientWidth : parent.clientHeight) -
            (Number.isFinite(padding) ? padding : 0);
        const elementStart = horizontal ? elementRect.left : elementRect.top;
        return Math.max(
            1,
            clientEdge - elementStart - (Number.isFinite(margin) ? margin : 0),
        );
    }
    // An auto-sized container can be no taller than its current child. Using
    // that rendered height as a resize limit makes the child feel stuck.
    function parentHasExplicitSize(el: HTMLElement, axis: "width" | "height") {
        const parent = el.parentElement;
        if (!parent || parent === el.ownerDocument.body) return false;
        const source = elements[Number(parent.dataset.workspaceElement)];
        if (!source) return true;
        const style = styleFor(source);
        const size = style.getPropertyValue(axis).trim().toLowerCase();
        const maximum = style
            .getPropertyValue(`max-${axis}`)
            .trim()
            .toLowerCase();
        return (
            (size !== "" && size !== "auto") ||
            (maximum !== "" && maximum !== "none")
        );
    }
    function growAutoHeightParent(el: HTMLElement, childHeight: number) {
        const parent = el.parentElement;
        if (
            !parent ||
            parent === el.ownerDocument.body ||
            parentHasExplicitSize(el, "height") ||
            el.ownerDocument.defaultView?.getComputedStyle(el).position !==
                "absolute"
        )
            return;
        const source = elements[Number(parent.dataset.workspaceElement)];
        const view = el.ownerDocument.defaultView;
        if (!source || !view) return;
        const parentRect = parent.getBoundingClientRect();
        const childRect = el.getBoundingClientRect();
        const parentStyle = view.getComputedStyle(parent);
        const childStyle = view.getComputedStyle(el);
        const paddingBottom =
            Number.parseFloat(parentStyle.paddingBottom) || 0;
        const neededContentHeight = Math.max(
            parent.clientHeight - paddingBottom,
            childRect.top -
                (parentRect.top + parent.clientTop) +
                childHeight +
                (Number.parseFloat(childStyle.marginBottom) || 0) -
                paddingBottom,
        );
        const style = styleFor(source);
        style.setProperty("min-height", `${Math.ceil(neededContentHeight)}px`);
        source.removeAttribute("style");
        writeStyle(source, style);
    }
    // Clamp pixel dimensions to the rendered parent and write linked
    // CSS.
    function setSize(el: HTMLElement, width: number, height: number) {
        const style = styleFor(el);
        const rendered = frame.contentDocument?.querySelector<HTMLElement>(
            `[data-workspace-element="${elements.indexOf(el)}"]`,
        );
        if (rendered) {
            width = Math.min(width, availableWithinParent(rendered, "width"));
        }
        for (const [name, value] of [
            ["width", width],
            ["height", height],
        ] as const) {
            if (value) style.setProperty(name, value + "px");
            else style.removeProperty(name);
        }
        if (rendered) growAutoHeightParent(rendered, height);
        style.boxSizing = "border-box";
        if (
            ["A", "SPAN", "B", "STRONG", "EM", "I", "LABEL"].includes(
                el.tagName,
            )
        )
            style.display = "inline-block";
        el.removeAttribute("style");
        writeStyle(el, style);
    }
    // Use the shared guarded HTML/CSS history for keyboard shortcuts.
    function changeHistory(redo: boolean) {
        if (workspace.snapshot().blocked) return;
        if (fileId) workspace.select(fileId);
        workspace.history(redo);
        refresh(true);
    }

    function historyShortcut(event: KeyboardEvent) {
        if (
            event.defaultPrevented ||
            event.isComposing ||
            event.altKey ||
            !(event.ctrlKey || event.metaKey) ||
            $("project-view").hidden ||
            preview ||
            workspace.snapshot().blocked ||
            document.querySelector("dialog[open]")
        )
            return;

        const key = event.key.toLowerCase();
        if (key !== "z" && key !== "y") return;
        // Targets in the preview belong to another window. Inspect the
        // node type instead of using the parent window's instanceof.
        const target = event.target as Element | null;
        if (
            target?.closest(
                "input, textarea, select, button, [contenteditable='true']",
            )
        )
            return;
        if (
            target?.nodeType === 1 &&
            target.closest("input, textarea, select, [contenteditable]")
        )
            return;

        const redo = key === "y" || event.shiftKey;
        if (!workspace.historyState(fileId)[redo ? "redo" : "undo"]) return;
        event.preventDefault();
        changeHistory(redo);
    }

    // Remove the entire selected subtree through the shared undo history.
    function removeSelection() {
        if (!elements[selected]) return;
        mutate(() => {
            elements[selected].remove();
            selected = -1;
        });
    }

    function deleteShortcut(event: KeyboardEvent) {
        if (
            (event.key !== "Delete" && event.key !== "Backspace") ||
            event.defaultPrevented ||
            event.isComposing ||
            event.repeat ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            $("project-view").hidden ||
            preview ||
            !fileId ||
            !elements[selected] ||
            workspace.snapshot().blocked ||
            document.querySelector("dialog[open]")
        )
            return;

        const target = event.target as Element | null;
        if (target?.nodeType === 1) {
            if (target.closest("input, textarea, select, [contenteditable]"))
                return;
            if (
                target.ownerDocument === document &&
                target !== document.body &&
                !target.closest("#project-view")
            )
                return;
        }
        event.preventDefault();
        removeSelection();
    }

    // Toggle persistent visibility using HTML state and the page CSS rule.
    function setElementHidden(el: HTMLElement, hidden: boolean) {
        const marker = "data-web-scratch-hidden-display";
        const style = styleFor(el);
        if (hidden) {
            if (el.hasAttribute(marker) || el.hidden) return;
            el.setAttribute(
                marker,
                JSON.stringify({
                    value: style.getPropertyValue("display"),
                    priority: style.getPropertyPriority("display"),
                }),
            );
            el.hidden = true;
            style.setProperty("display", "none", "important");
            writeStyle(el, style);
            return;
        }

        const previous = el.getAttribute(marker);
        el.hidden = false;
        el.removeAttribute(marker);
        if (previous) {
            try {
                const saved = JSON.parse(previous) as {
                    value: string;
                    priority: string;
                };
                if (saved.value)
                    style.setProperty("display", saved.value, saved.priority);
                else style.removeProperty("display");
                writeStyle(el, style);
            } catch {
                /* Keep the current CSS if the saved marker is malformed. */
            }
        }
    }

    function visibilityShortcut(event: KeyboardEvent) {
        const key = event.key.toLowerCase();
        if (
            key !== "h" ||
            !event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.defaultPrevented ||
            event.isComposing ||
            event.repeat ||
            $("project-view").hidden ||
            preview ||
            !fileId ||
            workspace.snapshot().blocked ||
            document.querySelector("dialog[open]")
        )
            return;

        const target = event.target as Element | null;
        if (
            target?.nodeType === 1 &&
            target.closest("input, textarea, select, [contenteditable]")
        )
            return;

        if (event.altKey) {
            const hidden = [
                ...model!.body.querySelectorAll<HTMLElement>("[hidden]"),
            ];
            if (!hidden.length) return;
            event.preventDefault();
            mutate(() => hidden.forEach((el) => setElementHidden(el, false)));
            return;
        }

        const element = elements[selected];
        if (!element || element.hidden) return;
        event.preventDefault();
        mutate(() => {
            setElementHidden(element, true);
            selected = -1;
        });
    }

    let heldDeletePageId: string | null = null;
    function pageDeleteShortcut(event: KeyboardEvent) {
        const target = event.target as Element | null;
        const isEditing =
            target?.nodeType === 1 &&
            !!target.closest("input, textarea, select, [contenteditable]");
        const pageTabs = $("project-pages");
        if (
            event.defaultPrevented ||
            event.isComposing ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            event.shiftKey ||
            isEditing ||
            $("project-view").hidden ||
            preview ||
            workspace.snapshot().blocked ||
            document.querySelector("dialog[open]")
        )
            return;

        if (event.type === "keydown" && event.key === "Delete") {
            const hovered = pageTabs.querySelector<HTMLButtonElement>(
                ".project-page-entry:hover [role='tab']",
            );
            if (!hovered || event.repeat) return;
            heldDeletePageId = hovered.dataset.fileId ?? null;
            if (!heldDeletePageId) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            return;
        }

        if (
            event.type === "keydown" &&
            event.key.toLowerCase() === "a" &&
            heldDeletePageId
        ) {
            if (!pageTabs.querySelector(".project-page-entry:hover")) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            heldDeletePageId = null;
            const pageIds = workspace
                .snapshot()
                .files.filter((file) => /\.html?$/i.test(file.name))
                .map((file) => file.id);
            if (workspace.deletePages(pageIds))
                requestAnimationFrame(() => $("project-new-page").focus());
            return;
        }

        if (event.type === "keyup" && event.key === "Delete") {
            const pageId = heldDeletePageId;
            heldDeletePageId = null;
            if (!pageId) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            workspace.deletePages([pageId]);
            requestAnimationFrame(() => {
                const activeTab = pageTabs.querySelector<HTMLElement>(
                    '[role="tab"][aria-selected="true"]',
                );
                (activeTab || $("project-new-page")).focus();
            });
        }
    }

    document.addEventListener("keydown", pageDeleteShortcut, true);
    document.addEventListener("keyup", pageDeleteShortcut, true);
    document.addEventListener("keydown", historyShortcut);
    document.addEventListener("keydown", deleteShortcut);
    document.addEventListener("keydown", visibilityShortcut);
    frame.addEventListener("load", () => {
        const doc = frame.contentDocument;
        if (!doc) return;
        // The iframe parser can recreate native controls from serialized media
        // markup. Remove them after load as well as before serialization so
        // they cannot cover the editor's resize handles.
        if (!preview) {
            doc.querySelectorAll<HTMLMediaElement>("audio, video").forEach(
                (media) => {
                    media.removeAttribute("controls");
                    media.controls = false;
                    media.draggable = false;
                },
            );
        }
        doc.addEventListener("dragover", (event) => {
            if (!event.dataTransfer?.types.includes("text/plain")) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
        });
        doc.addEventListener("drop", (event) => {
            const value = event.dataTransfer?.getData("text/plain") || "";
            const tag = value.replace("web-scratch-element:", "");
            if (
                !value.startsWith("web-scratch-element:") ||
                !["div", "p", "a", "button", "img", "audio", "video"].includes(
                    tag,
                ) ||
                preview
            )
                return;
            event.preventDefault();
            const rect = frame.getBoundingClientRect();
            dropPaletteElement(
                tag,
                rect.left + frame.clientLeft + event.clientX,
                rect.top + frame.clientTop + event.clientY,
            );
        });
        doc.addEventListener("pointerdown", beginCanvasDrag, true);
        doc.addEventListener("keydown", historyShortcut);
        doc.addEventListener("keydown", deleteShortcut);
        doc.addEventListener("keydown", visibilityShortcut);
        doc.addEventListener("keydown", hidePropertiesOnEscape);
        doc.addEventListener("keydown", moveSelectedWithArrow);
        doc.addEventListener("keyup", finishArrowMovement);
        doc.addEventListener("keydown", copyPasteShortcut);
        doc.addEventListener("focusin", (event) => {
            if (preview) return;
            const target = (event.target as Element).closest<HTMLElement>(
                "[data-workspace-element]",
            );
            if (target) select(Number(target.dataset.workspaceElement));
        });
        doc.addEventListener(
            "submit",
            (event) => event.preventDefault(),
            true,
        );
        doc.addEventListener(
            "click",
            (event) => {
                if (suppressCanvasClick) {
                    suppressCanvasClick = false;
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    return;
                }
                if (
                    (event.target as Element).closest<HTMLElement>(
                        "[data-editor-overlay]",
                    )
                )
                    return;
                if ((event.target as Element).closest<HTMLElement>("a"))
                    event.preventDefault();
                if (preview) return;
                event.preventDefault();
                const target = (event.target as Element).closest<HTMLElement>(
                    "[data-workspace-element]",
                );
                if (target) select(Number(target.dataset.workspaceElement));
                else selectPage();
            },
            true,
        );
        if (selected >= 0 && elements[selected])
            renderPropertyFields(elements[selected]);
        if (!preview) {
            doc.addEventListener("scroll", decorate, true);
            frame.contentWindow?.addEventListener("resize", decorate);
        }
        decorate();
    });
    window.addEventListener("resize", () => {
        decorate();
        updatePageScrollControls();
    });
    const outline = $("builder-outline");
    const outlineToggle = $("builder-outline-toggle");
    const setOutlineOpen = (open: boolean) => {
        outline.classList.toggle("is-open", open);
        outlineToggle.setAttribute("aria-expanded", String(open));
        outlineToggle.setAttribute(
            "aria-label",
            open ? "Hide element menu" : "Show element menu",
        );
        outlineToggle.title = open ? "Hide element menu" : "Show element menu";
        outlineToggle.textContent = open ? "‹" : "›";
    };
    outlineToggle.addEventListener("click", () => {
        setOutlineOpen(outlineToggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            outlineToggle.getAttribute("aria-expanded") === "true"
        ) {
            setOutlineOpen(false);
            outlineToggle.focus();
        }
    });
    function dropPaletteElement(
        tag: string,
        clientX: number,
        clientY: number,
    ) {
        const frameRect = frame.getBoundingClientRect();
        if (
            !fileId ||
            preview ||
            clientX < frameRect.left ||
            clientX > frameRect.right ||
            clientY < frameRect.top ||
            clientY > frameRect.bottom
        )
            return;
        const doc = frame.contentDocument;
        if (!doc) return;
        const childX = clientX - frameRect.left - frame.clientLeft;
        const childY = clientY - frameRect.top - frame.clientTop;
        const hit = doc
            .elementFromPoint(childX, childY)
            ?.closest<HTMLElement>("[data-workspace-element]");
        if (hit?.closest("[data-editor-overlay]")) return;
        const hitElement = hit
            ? elements[Number(hit.dataset.workspaceElement)]
            : model!.body;
        const parent =
            hitElement && containers.has(hitElement.tagName)
                ? hitElement
                : hitElement?.parentElement || model!.body;
        mutate(() => {
            const parentRendered =
                parent === model!.body
                    ? doc.body
                    : doc.querySelector<HTMLElement>(
                          `[data-workspace-element="${elements.indexOf(parent)}"]`,
                      ) || doc.body;
            const parentStyle = styleFor(parent);
            if (
                frame.contentWindow?.getComputedStyle(parentRendered)
                    .position === "static"
            ) {
                parentStyle.position = "relative";
                writeStyle(parent, parentStyle);
            }
            const created = add(tag, parent);
            const parentRect = parentRendered.getBoundingClientRect();
            const createdStyle = styleFor(created);
            createdStyle.setProperty("position", "absolute", "important");
            createdStyle.setProperty(
                "left",
                `${Math.max(0, Math.round(childX - parentRect.left - parentRendered.clientLeft))}px`,
                "important",
            );
            createdStyle.setProperty(
                "top",
                `${Math.max(0, Math.round(childY - parentRect.top - parentRendered.clientTop))}px`,
                "important",
            );
            createdStyle.setProperty("right", "auto", "important");
            createdStyle.setProperty("bottom", "auto", "important");
            writeStyle(created, createdStyle);
        });
    }
    document
        .querySelectorAll<HTMLButtonElement>("[data-add-tag]")
        .forEach((button) => {
            button.addEventListener("dragstart", (event) => {
                if (!fileId || workspace.snapshot().blocked || preview) {
                    event.preventDefault();
                    return;
                }
                event.dataTransfer?.setData(
                    "text/plain",
                    `web-scratch-element:${button.dataset.addTag}`,
                );
                if (event.dataTransfer)
                    event.dataTransfer.effectAllowed = "copy";
            });
            button.addEventListener("click", () =>
                mutate(() => {
                    const target = propertyTarget();
                    add(
                        button.dataset.addTag!,
                        target && containers.has(target.tagName)
                            ? target
                            : target?.parentElement || model!.body,
                    );
                }),
            );
        });
    $("image-upload").addEventListener("change", () => {
        const file = $("image-upload").files?.[0];
        if (!file) {
            replacementImage = null;
            return;
        }
        const targetImage = replacementImage;
        replacementImage = null;
        const requestedPageId = fileId;
        if (!file.type.startsWith("image/")) {
            message("Choose an image file.");
            return;
        }
        if (file.size > 12 * 1024 * 1024) {
            message("Choose an image smaller than 12 MB.");
            return;
        }
        const imageUrl = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
            URL.revokeObjectURL(imageUrl);
            if (!requestedPageId || fileId !== requestedPageId) return;
            const scale = Math.min(
                1,
                1800 / Math.max(image.naturalWidth, image.naturalHeight),
            );
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(
                1,
                Math.round(image.naturalHeight * scale),
            );
            const context = canvas.getContext("2d");
            if (!context) {
                message("This image could not be prepared for the page.");
                return;
            }
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            let source: string;
            try {
                source = canvas.toDataURL("image/webp", 0.82);
            } catch {
                message("This image could not be prepared for the page.");
                return;
            }
            if (source.length > 2_500_000) {
                message("This image is still too large after optimization.");
                return;
            }
            const alt = file.name.replace(/\\.[^.]+$/, "").trim() || "Image";
            mutate(() => {
                if (targetImage && elements.includes(targetImage)) {
                    targetImage.src = source;
                    targetImage.alt = alt;
                    selected = elements.indexOf(targetImage);
                    pageSelected = false;
                } else {
                    const target = propertyTarget();
                    const parent =
                        target && containers.has(target.tagName)
                            ? target
                            : target?.parentElement || model!.body;
                    const created = add("img", parent) as HTMLImageElement;
                    created.src = source;
                    created.alt = alt;
                }
            });
            message(`Added ${file.name}`);
        };
        image.onerror = () => {
            URL.revokeObjectURL(imageUrl);
            message("This image could not be opened.");
        };
        image.src = imageUrl;
    });
    $("media-upload").addEventListener("change", () => {
        const file = $("media-upload").files?.[0];
        if (!file) {
            replacementMedia = null;
            return;
        }
        const targetMedia = replacementMedia;
        replacementMedia = null;
        const mediaTag =
            targetMedia?.localName ||
            (file.type.startsWith("audio/") ? "audio" : "video");
        if (
            (mediaTag === "audio" && !file.type.startsWith("audio/")) ||
            (mediaTag === "video" && !file.type.startsWith("video/"))
        ) {
            message("Choose a " + mediaTag + " file.");
            return;
        }
        if (file.size > 1_800_000) {
            message(
                "Choose a media file smaller than 1.8 MB so it can be saved in the project.",
            );
            return;
        }
        const requestedPageId = fileId;
        const reader = new FileReader();
        reader.onerror = () => message("This media file could not be opened.");
        reader.onload = () => {
            const source = reader.result;
            if (typeof source !== "string" || source.length > 2_500_000) {
                message(
                    "This media file is too large to save in the project.",
                );
                return;
            }
            if (!requestedPageId || fileId !== requestedPageId) return;
            mutate(() => {
                let media =
                    targetMedia && elements.includes(targetMedia)
                        ? targetMedia
                        : null;
                if (!media) {
                    const target = propertyTarget();
                    const parent =
                        target && containers.has(target.tagName)
                            ? target
                            : target?.parentElement || model!.body;
                    media = add(mediaTag, parent) as HTMLMediaElement;
                }
                media.controls = true;
                media.preload = "metadata";
                media.src = source;
                media.load();
                selected = elements.indexOf(media);
                pageSelected = false;
            });
            message("Added " + file.name);
        };
        reader.readAsDataURL(file);
    });
    $("project-new-page").addEventListener("click", () => workspace.newPage());
    $("project-preview").addEventListener("click", () => {
        preview = !preview;
        applyCanvasSize();
        if (preview) {
            propertiesOpen = false;
            propertiesCollapsed = false;
        }
        $("project-preview").textContent = preview
            ? "Back to editing"
            : "Preview website";
        $("project-preview").setAttribute("aria-pressed", String(preview));
        $("project-layout").classList.toggle("preview-only", preview);
        refresh(true);
    });
    $("project-properties-toggle").addEventListener("click", () => {
        if (selected < 0 || preview) return;
        propertiesOpen = !propertiesOpen;
        propertiesCollapsed = false;
        inspector();
        if (propertiesOpen)
            (pageSelected
                ? $("property-fields").querySelector<HTMLElement>(
                      "input, select",
                  )
                : $("project-text")
            )?.focus();
    });
    $("properties-close").addEventListener("click", () => {
        propertiesOpen = false;
        propertiesCollapsed = false;
        inspector();
        $("project-properties-toggle").focus();
    });
    function hidePropertiesOnEscape(event: KeyboardEvent) {
        if (event.key !== "Escape" || !propertiesOpen) return;
        propertiesOpen = false;
        propertiesCollapsed = false;
        inspector();
        $("project-properties-toggle").focus();
    }
    document.addEventListener("keydown", hidePropertiesOnEscape);
    $("properties-reopen").addEventListener("click", () => {
        propertiesCollapsed = false;
        propertiesOpen = true;
        inspector();
        (pageSelected
            ? $("property-fields").querySelector<HTMLElement>("input, select")
            : $("project-text")
        )?.focus();
    });
    const drawer = $("properties-section");
    const dragHandle = $("properties-drag-handle");
    dragHandle.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || !event.isPrimary) return;
        event.preventDefault();
        const workspaceBounds = $("main-page").getBoundingClientRect();
        const startX = event.clientX;
        let moved = false;
        const stop = () => {
            document.removeEventListener("pointermove", move);
            document.removeEventListener("pointerup", finish);
            document.removeEventListener("pointercancel", finish);
            drawer.style.transform = "";
        };
        const move = (moveEvent: PointerEvent) => {
            const delta = moveEvent.clientX - startX;
            if (Math.abs(delta) < 4) return;
            moved = true;
            drawer.style.transform = `translateX(${delta}px)`;
            if (moveEvent.clientX < workspaceBounds.right - 8) return;
            stop();
            propertiesOpen = false;
            propertiesCollapsed = true;
            inspector();
        };
        const finish = () => {
            stop();
            if (moved) return;
            propertiesOpen = false;
            propertiesCollapsed = true;
            inspector();
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", finish, { once: true });
        document.addEventListener("pointercancel", finish, { once: true });
    });
    dragHandle.addEventListener("click", (event) => {
        if (event.detail !== 0) return;
        propertiesOpen = false;
        propertiesCollapsed = true;
        inspector();
    });
    const resizeDirection = (event: PointerEvent) => {
        const bounds = drawer.getBoundingClientRect();
        const nearLeft = event.clientX - bounds.left <= 8;
        const nearRight = bounds.right - event.clientX <= 8;
        const nearTop = event.clientY - bounds.top <= 8;
        const nearBottom = bounds.bottom - event.clientY <= 8;
        const horizontal = nearLeft ? "w" : nearRight ? "e" : "";
        const vertical = nearTop ? "n" : nearBottom ? "s" : "";
        return vertical + horizontal;
    };
    const resizeCursors: Record<string, string> = {
        n: "ns-resize",
        e: "ew-resize",
        s: "ns-resize",
        w: "ew-resize",
        ne: "nesw-resize",
        nw: "nwse-resize",
        se: "nwse-resize",
        sw: "nesw-resize",
    };
    let resizing = false;
    drawer.addEventListener("pointermove", (event) => {
        if (resizing) return;
        drawer.style.cursor = resizeCursors[resizeDirection(event)] || "";
    });
    drawer.addEventListener("pointerleave", () => {
        drawer.style.cursor = "";
    });
    drawer.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || !event.isPrimary) return;
        const direction = resizeDirection(event);
        if (!direction) return;
        event.preventDefault();
        resizing = true;
        drawer.style.cursor = resizeCursors[direction];
        const pointerId = event.pointerId;
        const startX = event.clientX;
        const startY = event.clientY;
        const startBounds = drawer.getBoundingClientRect();
        // The drawer is anchored to the outer workspace edge, independently
        // of the iframe and the Project pane's scrolling area.
        const workspaceBounds = $("main-page").getBoundingClientRect();
        const startLeft = startBounds.left - workspaceBounds.left;
        const startTop = startBounds.top - workspaceBounds.top;
        const startRight = startLeft + startBounds.width;
        const startHeight = startBounds.height;
        const minWidth = Math.min(240, workspaceBounds.width - 16);
        const minHeight = Math.min(180, workspaceBounds.height - startTop - 8);
        const maxHeight = Math.max(
            minHeight,
            workspaceBounds.height - startTop - 8,
        );
        const clamp = (value: number, min: number, max: number) =>
            Math.max(min, Math.min(max, value));
        let pendingMove: PointerEvent | null = null;
        let frame = 0;
        let active = true;
        const applySize = (moveEvent: PointerEvent) => {
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;
            let left = startLeft;
            let right = startRight;
            let height = startHeight;
            if (direction.includes("w"))
                left = clamp(startLeft + deltaX, 8, startRight - minWidth);
            if (direction.includes("e"))
                right = clamp(
                    startRight + deltaX,
                    startLeft + minWidth,
                    workspaceBounds.width - 8,
                );
            if (direction.includes("n")) {
                height = clamp(startHeight - deltaY, minHeight, maxHeight);
                drawer.style.top = `${startTop + startHeight - height}px`;
            } else if (direction.includes("s")) {
                height = clamp(startHeight + deltaY, minHeight, maxHeight);
            }
            drawer.style.width = `${right - left}px`;
            drawer.style.height = `${height}px`;
            drawer.style.right = `${workspaceBounds.width - right}px`;
        };
        const move = (moveEvent: PointerEvent) => {
            if (!active || moveEvent.pointerId !== pointerId) return;
            pendingMove = moveEvent;
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                if (active && pendingMove) applySize(pendingMove);
                pendingMove = null;
            });
        };
        const stop = (stopEvent: PointerEvent) => {
            if (!active || stopEvent.pointerId !== pointerId) return;
            if (stopEvent.type === "pointerup") applySize(stopEvent);
            active = false;
            resizing = false;
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            pendingMove = null;
            document.removeEventListener("pointermove", move);
            document.removeEventListener("pointerup", stop);
            document.removeEventListener("pointercancel", stop);
            drawer.removeEventListener("lostpointercapture", lostCapture);
            if (drawer.hasPointerCapture(pointerId))
                drawer.releasePointerCapture(pointerId);
        };
        const lostCapture = (lostEvent: PointerEvent) => stop(lostEvent);
        drawer.setPointerCapture(pointerId);
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", stop);
        document.addEventListener("pointercancel", stop);
        drawer.addEventListener("lostpointercapture", lostCapture);
    });
    const propertiesForm = $("project-properties");
    let propertyInputTimer = 0;
    let textInputTimer = 0;
    propertiesForm.addEventListener("input", (event) => {
        const target = event.target;
        if (
            target instanceof HTMLTextAreaElement &&
            target.id === "project-text"
        ) {
            window.clearTimeout(textInputTimer);
            const selectedElement = propertyTarget();
            textInputTimer = window.setTimeout(() => {
                if (
                    !selectedElement ||
                    propertyTarget() !== selectedElement ||
                    pageSelected ||
                    selectedElement.children.length > 0 ||
                    voids.has(selectedElement.tagName)
                )
                    return;
                selectedElement.textContent = target.value;
                commit();
            }, 120);
            return;
        }
        window.clearTimeout(propertyInputTimer);
        propertyInputTimer = window.setTimeout(() => {
            if (
                target instanceof HTMLTextAreaElement &&
                target.id === "extra-attributes" &&
                !parseExtraAttributes(target.value)
            ) {
                const error = $("project-error");
                if (error.textContent?.startsWith("Use an attribute JSON"))
                    error.textContent = "";
                return;
            }
            propertiesForm.requestSubmit();
        }, 140);
    });
    propertiesForm.addEventListener("change", (event) => {
        propertiesForm.requestSubmit();
    });
    propertiesForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const el = propertyTarget();
        if (!el || workspace.snapshot().blocked) return;
        if (pageSelected && model) {
            const title =
                $("page-title-property")
                    .querySelector<HTMLInputElement>("input")
                    ?.value.trim() || "My page";
            if (model.title !== title) mutate(() => (model!.title = title));
            return;
        }
        const href = $("project-href").value.trim();
        if (el.tagName === "A" && !safeLink(href)) {
            $("project-error").textContent =
                "Use a web address, relative path, #anchor, mailto: or tel: link.";
            return;
        }
        if (!applyPropertyFields(el)) return;
        mutate(() => {
            if (!pageSelected && !el.children.length && !voids.has(el.tagName))
                el.textContent = $("project-text").value;
            if (!pageSelected && el.tagName === "A")
                el.setAttribute("href", href || "#");
        });
    });
    window.addEventListener("workspace-change", schedule);
    window.addEventListener("property-settings-change", () => {
        refreshPaletteNames();
        const element = propertyTarget();
        if (element) {
            renderPropertyFields(element);
            refresh(true);
        }
    });
    new MutationObserver(() => {
        if (!$("project-view").hidden) refresh(true);
    }).observe($("project-view"), {
        attributes: true,
        attributeFilter: ["hidden"],
    });
    refresh();
    refreshPaletteNames();
}
