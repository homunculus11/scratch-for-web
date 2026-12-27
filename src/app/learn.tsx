import { createRoot } from "react-dom/client";
import { Navbar } from "./Navbar";

createRoot(document.getElementById("app-root")!).render(
    <Navbar page="learn" />,
);
