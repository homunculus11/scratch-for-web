import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Workspace } from "./Workspace";
import { createWorkspace } from "../features/code-editor/editor";
import { initializeBuilder } from "../features/builder/builder";

const root = createRoot(document.getElementById("app-root")!);

// The editor and canvas use the mounted controls as their DOM boundary.
flushSync(() => root.render(<Workspace />));
initializeBuilder(createWorkspace());
