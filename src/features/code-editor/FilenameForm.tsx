import { useState, type FormEvent } from "react";

interface FilenameFormProps {
    title: string;
    initialName: string;
    initialParent: string;
    folders: string[];
    folderMode: boolean;
    fixedParent: boolean;
    pageOnly: boolean;
    onCancel: () => void;
    onSave: (leaf: string, parent: string) => string | undefined;
}

export function FilenameForm({
    title,
    initialName,
    initialParent,
    folders,
    folderMode,
    fixedParent,
    pageOnly,
    onCancel,
    onSave,
}: FilenameFormProps) {
    const [error, setError] = useState("");
    const placeholder = folderMode ? "New folder" : "index.html";
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const filename =
            String(data.get("filename") ?? "").trim() ||
            (pageOnly ? placeholder : "");
        if (pageOnly && !/\.html?$/i.test(filename)) {
            setError("Use an .html extension for a page.");
            return;
        }
        const parent = fixedParent
            ? initialParent
            : String(data.get("parent") ?? "");
        const message = onSave(filename, parent);
        if (message) setError(message);
    }

    return (
        <form id="filename-form" onSubmit={submit}>
            <h2 id="filename-title">{title}</h2>
            <label id="filename-label" htmlFor="filename-input">
                {folderMode ? "Folder name" : "File name"}
            </label>
            <input
                id="filename-input"
                name="filename"
                type="text"
                placeholder={placeholder}
                defaultValue={initialName}
                maxLength={160}
                required={!pageOnly}
                autoComplete="off"
                aria-describedby={
                    (fixedParent ? "creation-path" : "filename-help") +
                    " filename-error"
                }
                onKeyDown={(event) => {
                    const field = event.currentTarget;
                    if (
                        pageOnly &&
                        event.key === "Tab" &&
                        !event.shiftKey &&
                        !field.value.trim()
                    ) {
                        event.preventDefault();
                        field.value = placeholder;
                        field.select();
                    }
                }}
            />
            {fixedParent ? (
                <p id="creation-path" className="creation-path">
                    Path: /{initialParent}
                    {initialParent && "/"}
                </p>
            ) : (
                <>
                    <div id="parent-picker">
                        <label htmlFor="parent-folder">Folder</label>
                        <select
                            id="parent-folder"
                            name="parent"
                            defaultValue={initialParent}
                        >
                            {folders.map((folder) => (
                                <option key={folder} value={folder}>
                                    {folder || "Project root"}
                                </option>
                            ))}
                        </select>
                    </div>
                    <p id="filename-help" className="small-note">
                        Choose a folder above. No directory paths needed.
                    </p>
                </>
            )}
            <p id="filename-error" className="form-error" role="alert">
                {error}
            </p>
            <div className="dialog-actions">
                <button
                    type="button"
                    className="text-button"
                    onClick={onCancel}
                >
                    Cancel
                </button>
                <button className="primary-button" type="submit">
                    Save
                </button>
            </div>
        </form>
    );
}
