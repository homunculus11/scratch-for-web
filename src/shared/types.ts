/** Browser workspace data. Keep persisted names compatible with v1. */
export interface WorkspaceFile {
    id: string;
    name: string;
    content: string;
    /** Legacy access timestamp used to migrate older saved page orders. */
    lastAccessed?: number;
    pageOrder?: number;
}

export interface WorkspaceState {
    files: WorkspaceFile[];
    folders: string[];
    activeId: string | null;
    settings: {
        fontSize: number;
        indentSize: number;
        lineNumbers: boolean;
        advancedProperties: boolean;
        advancedUnits: boolean;
        dragAlignment: boolean;
        friendlyElementNames: boolean;
    };
}

export interface HistoryEntry {
    content: string;
    start: number;
    end: number;
    paired?: { name: string; content: string };
}

export interface FileHistory {
    entries: HistoryEntry[];
    index: number;
}

export interface EditorPosition {
    start: number;
    end: number;
    top: number;
    left: number;
}

export type ExplorerEntry =
    { id: string; folder?: never } | { folder: string; id?: never };

export type PropertyControl = HTMLInputElement | HTMLSelectElement;
export type PropertyType = "attribute" | "style" | "class";
