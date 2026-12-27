import type { MouseEvent, PointerEvent } from "react";
import type { ExplorerEntry, WorkspaceFile } from "../../shared/types";

interface FileTreeProps {
    files: readonly WorkspaceFile[];
    folders: readonly string[];
    expanded: ReadonlySet<string>;
    activeId: string | null;
    selectedFolder: string;
    parentOf: (path: string) => string;
    basename: (path: string) => string;
    toggleFolder: (folder: string) => void;
    renameFolder: (folder: string) => void;
    deleteFolder: (folder: string) => void;
    folderMenu: (
        folder: string,
        target: HTMLElement,
        x?: number,
        y?: number,
    ) => void;
    openFile: (file: WorkspaceFile, parent: string) => void;
    renameFile: (file: WorkspaceFile) => void;
    exportFile: (file: WorkspaceFile) => void;
    deleteFile: (file: WorkspaceFile) => void;
    startDrag: (
        handle: HTMLButtonElement,
        entry: ExplorerEntry,
        event: globalThis.PointerEvent,
    ) => void;
}

function Action({
    icon,
    label,
    title = label,
    onClick,
}: {
    icon: string;
    label: string;
    title?: string;
    onClick: () => void;
}) {
    return (
        <button
            className="rename-action"
            title={title}
            aria-label={label}
            onClick={onClick}
        >
            {icon}
        </button>
    );
}

function FolderIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M3 7V5h6l2 3h10v11H3Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function FileTree({
    tree,
    parent = "",
}: {
    tree: FileTreeProps;
    parent?: string;
}) {
    const folders = tree.folders
        .filter((path) => tree.parentOf(path) === parent)
        .sort();
    const files = tree.files
        .filter(({ name }) => tree.parentOf(name) === parent)
        .sort((a, b) => a.name.localeCompare(b.name));

    function drag(
        event: PointerEvent<HTMLButtonElement>,
        entry: ExplorerEntry,
    ) {
        tree.startDrag(event.currentTarget, entry, event.nativeEvent);
    }

    function showMenu(
        folder: string,
        row: Element | null,
        event?: MouseEvent,
    ) {
        const trigger = row?.querySelector<HTMLButtonElement>(".folder-more");
        if (trigger)
            tree.folderMenu(folder, trigger, event?.clientX, event?.clientY);
    }

    if (parent && !folders.length && !files.length)
        return <li className="folder-empty">Empty folder</li>;

    return (
        <>
            {folders.map((folder) => {
                const open = tree.expanded.has(folder);
                return (
                    <li key={folder}>
                        <div
                            className="folder-row draggable-row"
                            data-drop-folder={folder}
                            onContextMenu={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                showMenu(folder, event.currentTarget, event);
                            }}
                        >
                            <button
                                className="folder-toggle"
                                title={folder}
                                data-folder={folder}
                                aria-label={"Folder " + folder}
                                aria-expanded={open}
                                aria-pressed={tree.selectedFolder === folder}
                                onClick={() => tree.toggleFolder(folder)}
                                onPointerDown={(event) =>
                                    drag(event, { folder })
                                }
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "ContextMenu" ||
                                        (event.shiftKey && event.key === "F10")
                                    ) {
                                        event.preventDefault();
                                        showMenu(
                                            folder,
                                            event.currentTarget.parentElement,
                                        );
                                    }
                                }}
                            >
                                <span
                                    className="folder-chevron"
                                    aria-hidden="true"
                                >
                                    {open ? "⌄" : "›"}
                                </span>
                                <FolderIcon />
                                <span className="folder-name">
                                    {tree.basename(folder)}
                                </span>
                            </button>
                            <Action
                                icon="✎"
                                title="Rename"
                                label={"Rename folder " + folder}
                                onClick={() => tree.renameFolder(folder)}
                            />
                            <Action
                                icon="⌫"
                                label={"Delete folder " + folder}
                                onClick={() => tree.deleteFolder(folder)}
                            />
                            <button
                                className="folder-more"
                                aria-label={"Actions for folder " + folder}
                                aria-haspopup="menu"
                                onClick={(event) =>
                                    tree.folderMenu(
                                        folder,
                                        event.currentTarget,
                                    )
                                }
                            >
                                ⋯
                            </button>
                        </div>
                        {open && (
                            <ul
                                className="folder-children"
                                aria-label={"Contents of " + folder}
                                data-parent-folder={folder}
                                data-drop-folder={folder}
                            >
                                <FileTree tree={tree} parent={folder} />
                            </ul>
                        )}
                    </li>
                );
            })}
            {files.map((file) => (
                <li key={file.id}>
                    <div
                        className="file-row draggable-row"
                        data-drop-folder={parent}
                    >
                        <button
                            className="file-button"
                            title={file.name}
                            aria-label={"Open file " + file.name}
                            aria-current={
                                file.id === tree.activeId ? "true" : undefined
                            }
                            onClick={() => tree.openFile(file, parent)}
                            onPointerDown={(event) =>
                                drag(event, { id: file.id })
                            }
                        >
                            {tree.basename(file.name)}
                        </button>
                        <Action
                            icon="✎"
                            title="Rename"
                            label={"Rename file " + file.name}
                            onClick={() => tree.renameFile(file)}
                        />
                        <Action
                            icon="↓"
                            label={"Export file " + file.name}
                            onClick={() => tree.exportFile(file)}
                        />
                        <Action
                            icon="⌫"
                            label={"Delete file " + file.name}
                            onClick={() => tree.deleteFile(file)}
                        />
                    </div>
                </li>
            ))}
        </>
    );
}
