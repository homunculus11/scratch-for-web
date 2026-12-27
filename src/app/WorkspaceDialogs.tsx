export function WorkspaceDialogs() {
    return (
        <>
            <dialog id="filename-dialog" aria-labelledby="filename-title" />
            <dialog id="delete-dialog" aria-labelledby="delete-title">
                <h2 id="delete-title">Delete file?</h2>
                <p id="delete-description" />
                <div className="dialog-actions">
                    <button
                        className="text-button"
                        data-close-dialog=""
                        autoFocus
                    >
                        Cancel
                    </button>
                    <button
                        id="confirm-delete"
                        className="primary-button danger-button"
                    >
                        Delete file
                    </button>
                </div>
            </dialog>
            <dialog id="import-dialog" aria-labelledby="import-title">
                <h2 id="import-title">Import files or a folder</h2>
                <p id="import-destination" className="creation-path" />
                <div className="import-options">
                    <button id="choose-files" className="text-button">
                        Choose files
                    </button>
                    <button id="choose-folder" className="text-button">
                        Choose folder
                    </button>
                </div>
                <p className="small-note">
                    Folder imports keep their subfolders. UTF-8 text files up
                    to 1 MiB each. Empty folders are not included.
                </p>
                <p
                    id="folder-import-unavailable"
                    className="small-note"
                    hidden
                >
                    Your browser does not support choosing a folder. Choose
                    files instead.
                </p>
                <div className="dialog-actions">
                    <button className="text-button" data-close-dialog="">
                        Cancel
                    </button>
                </div>
            </dialog>
            <dialog id="clear-dialog" aria-labelledby="clear-title">
                <h2 id="clear-title">Clear workspace?</h2>
                <p>
                    This removes all files, folders, and editing history from
                    this browser workspace. Editor preferences are kept.
                    Download anything you want to keep first.
                </p>
                <div className="dialog-actions">
                    <button
                        className="text-button"
                        data-close-dialog=""
                        autoFocus
                    >
                        Cancel
                    </button>
                    <button
                        id="confirm-clear"
                        className="primary-button danger-button"
                    >
                        Clear everything
                    </button>
                </div>
            </dialog>
            <dialog id="settings-dialog" aria-labelledby="settings-title">
                <div className="dialog-heading">
                    <h2 id="settings-title">Settings</h2>
                    <button
                        className="icon-button"
                        aria-label="Close editor settings"
                        data-close-dialog=""
                    >
                        ×
                    </button>
                </div>
                <label htmlFor="font-size">Font size</label>
                <select id="font-size">
                    <option value="14">14 px</option>
                    <option value="16">16 px</option>
                    <option value="18">18 px</option>
                    <option value="20">20 px</option>
                </select>
                <label htmlFor="indent-size">Indentation</label>
                <select id="indent-size">
                    <option value="2">2 spaces</option>
                    <option value="4">4 spaces</option>
                    <option value="8">8 spaces</option>
                </select>
                <label className="checkbox-label">
                    <input
                        id="show-line-numbers"
                        type="checkbox"
                        defaultChecked
                    />{" "}
                    Show line numbers
                </label>
                <label className="checkbox-label">
                    <input
                        id="show-advanced-properties"
                        type="checkbox"
                        defaultChecked
                    />{" "}
                    Show Advanced Properties
                </label>
                <label className="checkbox-label">
                    <input id="show-advanced-units" type="checkbox" /> Show
                    advanced CSS units
                </label>
                <label className="checkbox-label">
                    <input
                        id="show-drag-alignment"
                        type="checkbox"
                        defaultChecked
                    />{" "}
                    Align elements while dragging
                </label>
                <label className="checkbox-label">
                    <input
                        id="show-friendly-element-names"
                        type="checkbox"
                        defaultChecked
                    />{" "}
                    Use friendly element names
                </label>
                <p className="small-note">
                    Applies to this editor. Preferences are saved in this
                    browser.
                </p>
            </dialog>
            <div
                id="folder-menu"
                className="folder-menu"
                role="menu"
                aria-label="Folder actions"
                hidden
            >
                <button role="menuitem" id="menu-new-file">
                    ＋ New file
                </button>
                <button role="menuitem" id="menu-new-folder">
                    New folder
                </button>
                <button role="menuitem" id="menu-rename-folder">
                    Rename folder
                </button>
                <button role="menuitem" id="menu-delete-folder">
                    Delete empty folder
                </button>
            </div>
        </>
    );
}
