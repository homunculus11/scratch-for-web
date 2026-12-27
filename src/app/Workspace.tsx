import { useState } from "react";
import { Navbar } from "./Navbar";
import { ViewTabs, type View } from "./ViewTabs";
import { WorkspaceDialogs } from "./WorkspaceDialogs";

export function Workspace() {
    const [view, setView] = useState<View>("project");
    return (
        <>
            <a className="skip-link" href="#main">
                Skip to workspace
            </a>
            <Navbar page="workspace" />
            <main id="main" className="main-window" tabIndex={-1}>
                <div id="main-page" className="workspace">
                    <WorkspaceToolbar view={view} onSelect={setView} />
                    <ProjectView hidden={view !== "project"} />
                    <CodeView hidden={view !== "code"} />
                </div>
            </main>
            <footer className="site-footer" aria-label="Footer" />
            <WorkspaceDialogs />
        </>
    );
}

function WorkspaceToolbar({
    view,
    onSelect,
}: {
    view: View;
    onSelect: (view: View) => void;
}) {
    return (
        <div className="workspace-toolbar">
            <ViewTabs view={view} onSelect={onSelect} />

            <button
                id="project-properties-toggle"
                hidden={view !== "project"}
                className="icon-button"
                type="button"
                title="Element properties"
                aria-label="Element properties"
                aria-controls="properties-section"
                aria-expanded="false"
                aria-haspopup="dialog"
                disabled
            >
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    aria-hidden="true"
                >
                    <path d="M4 6h5m4 0h7M4 12h9m4 0h3M4 18h3m4 0h9" />
                    <circle cx="11" cy="6" r="2" />
                    <circle cx="15" cy="12" r="2" />
                    <circle cx="9" cy="18" r="2" />
                </svg>
            </button>
            <button
                id="project-preview"
                hidden={view !== "project"}
                className="primary-button"
                aria-pressed="false"
            >
                Preview website
            </button>
        </div>
    );
}

function ProjectView({ hidden }: { hidden: boolean }) {
    return (
        <section
            id="project-view"
            hidden={hidden}
            className="view project-view"
            role="tabpanel"
            aria-labelledby="project-tab"
            tabIndex={0}
        >
            <div className="project-pagebar">
                <div className="project-tab-strip">
                    <button
                        id="project-pages-left"
                        className="project-scroll-button"
                        type="button"
                        aria-label="Scroll to previous pages"
                        hidden
                    >
                        ‹
                    </button>
                    <div
                        id="project-pages"
                        className="project-pages"
                        role="tablist"
                        aria-label="Website pages"
                    />
                    <button
                        id="project-pages-right"
                        className="project-scroll-button"
                        type="button"
                        aria-label="Scroll to more pages"
                        hidden
                    >
                        ›
                    </button>
                </div>
                <button id="project-new-page" className="text-button">
                    + New page
                </button>
            </div>
            <div id="project-empty" className="builder-empty">
                <h2>Start with an HTML file</h2>
                <p>Add a page above or import an HTML file in Code.</p>
            </div>
            <div id="project-layout" className="builder-layout" hidden>
                <aside
                    id="builder-outline"
                    className="builder-outline"
                    aria-label="Add elements"
                >
                    <h2 className="pane-title">Elements</h2>
                    <div className="element-palette">
                        <button data-add-tag="div" draggable="true">
                            + Container
                        </button>
                        <button data-add-tag="p" draggable="true">
                            + Text
                        </button>
                        <button data-add-tag="a" draggable="true">
                            + Link
                        </button>
                        <button data-add-tag="button" draggable="true">
                            + Button
                        </button>
                        <button
                            id="add-image"
                            data-add-tag="img"
                            draggable="true"
                        >
                            + Image
                        </button>
                        <button data-add-tag="audio" draggable="true">
                            + Audio
                        </button>
                        <button data-add-tag="video" draggable="true">
                            + Video
                        </button>
                    </div>
                    <input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        hidden
                    />
                    <input
                        id="media-upload"
                        type="file"
                        accept="audio/*,video/*"
                        hidden
                    />
                </aside>
                <button
                    id="builder-outline-toggle"
                    className="builder-outline-toggle"
                    type="button"
                    aria-label="Show element menu"
                    aria-controls="builder-outline"
                    aria-expanded="false"
                    title="Show element menu"
                >
                    ›
                </button>
                <div className="builder-stage">
                    <div
                        className="canvas-viewport-controls"
                        aria-label="Preview size"
                    >
                        <label htmlFor="canvas-width">Width</label>
                        <input
                            id="canvas-width"
                            type="text"
                            inputMode="numeric"
                            placeholder="Auto"
                            aria-label="Preview width in pixels"
                        />
                        <span className="canvas-size-unit" aria-hidden="true">
                            px
                        </span>
                        <label htmlFor="canvas-height">Height</label>
                        <input
                            id="canvas-height"
                            type="text"
                            inputMode="numeric"
                            placeholder="Auto"
                            aria-label="Preview height in pixels"
                        />
                        <span className="canvas-size-unit" aria-hidden="true">
                            px
                        </span>{" "}
                    </div>
                    <iframe
                        id="project-frame"
                        title="Website preview"
                        sandbox="allow-same-origin"
                        referrerPolicy="no-referrer"
                    />
                </div>
            </div>
            <section
                id="properties-section"
                className="builder-inspector"
                role="dialog"
                aria-modal="false"
                aria-labelledby="properties-title"
                hidden
            >
                <header className="properties-drawer-header">
                    <div>
                        <h2 id="properties-title">Element properties</h2>
                        <h3 id="project-tag" />
                    </div>
                    <div className="properties-drawer-actions">
                        <button
                            id="properties-drag-handle"
                            className="icon-button properties-drag-handle"
                            type="button"
                            aria-label="Drag properties panel; move to the right edge to hide"
                            title="Drag to the right edge to hide"
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <circle cx="8" cy="6" r="1.5" />
                                <circle cx="16" cy="6" r="1.5" />
                                <circle cx="8" cy="12" r="1.5" />
                                <circle cx="16" cy="12" r="1.5" />
                                <circle cx="8" cy="18" r="1.5" />
                                <circle cx="16" cy="18" r="1.5" />
                            </svg>
                        </button>
                        <button
                            id="properties-close"
                            className="icon-button"
                            type="button"
                            aria-label="Close element properties"
                            title="Close properties"
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <path d="m6 6 12 12M18 6 6 18" />
                            </svg>
                        </button>
                    </div>
                </header>
                <form id="project-properties" hidden>
                    <label htmlFor="project-text">Text</label>
                    <textarea id="project-text" rows={3} />
                    <div id="project-link">
                        <label htmlFor="project-href">Link destination</label>
                        <input id="project-href" type="text" />
                    </div>
                    <div id="property-fields" className="property-grid" />
                    <p
                        id="project-error"
                        className="form-error"
                        role="alert"
                    />
                </form>
            </section>
            <button
                id="properties-reopen"
                className="properties-reopen"
                type="button"
                aria-label="Reopen element properties"
                title="Show element properties"
                hidden
            >
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="m14 5-7 7 7 7" />
                </svg>
            </button>
            <p id="project-status" className="builder-status" role="status" />
        </section>
    );
}

function CodeView({ hidden }: { hidden: boolean }) {
    return (
        <section
            id="code-view"
            hidden={hidden}
            className="view code-view"
            role="tabpanel"
            aria-labelledby="code-tab"
            tabIndex={0}
        >
            <aside className="file-pane" aria-label="Project files">
                <div className="files-heading">
                    <button
                        id="root-folder"
                        className="text-button pane-title"
                        title="Select root folder / drop here"
                        aria-label="Files root"
                        aria-pressed="true"
                    >
                        Files
                    </button>
                    <div className="file-tools">
                        <button
                            id="new-file"
                            className="icon-button"
                            title="New file"
                            aria-label="New file"
                        >
                            +
                        </button>
                        <button
                            id="new-folder"
                            className="icon-button"
                            title="New folder"
                            aria-label="New folder"
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z" />
                                <path d="M9 13h6m-3-3v6" />
                            </svg>
                        </button>
                    </div>
                </div>

                <input id="file-upload" type="file" multiple hidden />
                <input
                    id="folder-upload"
                    type="file"
                    webkitdirectory
                    multiple
                    hidden
                />
                <ul id="file-list" className="file-list" aria-label="Files" />
                <p id="files-empty" className="small-note">
                    Your files will appear here.
                </p>
            </aside>
            <div className="editor-pane">
                <div className="editor-toolbar">
                    <h1 id="active-filename" className="pane-title">
                        Code
                    </h1>
                    <div className="editor-actions">
                        <button
                            id="download-file"
                            className="text-button"
                            disabled
                        >
                            Export Project
                        </button>
                        <button
                            id="editor-settings"
                            className="icon-button editor-settings-button"
                            aria-label="Editor settings"
                            title="Editor settings"
                            aria-haspopup="dialog"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                width="20"
                                height="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <path d="M4 7h5m4 0h7M4 17h9m4 0h3" />
                                <circle cx="11" cy="7" r="2" />
                                <circle cx="15" cy="17" r="2" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div id="editor-empty" className="editor-empty">
                    <span className="empty-code-mark" aria-hidden="true">
                        &lt;/&gt;
                    </span>
                    <h2>Start with a file</h2>
                    <p>Create a file or import your existing code.</p>
                    <button id="create-first-file" className="primary-button">
                        Create file
                    </button>
                </div>
                <div id="code-surface" className="code-surface" hidden>
                    <pre
                        id="line-numbers"
                        className="line-numbers"
                        aria-hidden="true"
                    >
                        1
                    </pre>
                    <textarea
                        id="code-input"
                        aria-label="Code editor"
                        spellCheck="false"
                        autoCapitalize="off"
                        autoComplete="off"
                        autoCorrect="off"
                        wrap="off"
                    />
                </div>
                <div className="workspace-tools">
                    <button
                        id="import-files"
                        className="text-button"
                        title="Import files or a folder"
                        aria-haspopup="dialog"
                    >
                        <span aria-hidden="true">↥</span> Import
                    </button>
                    <button
                        id="clear-workspace"
                        className="text-button danger-text"
                        title="Clear all files and folders"
                    >
                        Clear workspace
                    </button>
                </div>
                <div className="editor-status">
                    <span id="save-status" className="is-saved" role="status">
                        Saved in this browser
                    </span>
                    <span id="cursor-position">Ln 1, Col 1</span>
                    <button id="undo-delete" className="text-button" hidden>
                        Undo delete
                    </button>
                </div>
            </div>
        </section>
    );
}
