/** Shared progressive enhancement for the static documentation library. */
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { OnThisPage } from "./OnThisPage";

const sidebar = document.querySelector<HTMLDetailsElement>(".docs-sidebar");
const toolsMenu =
    document.querySelector<HTMLDetailsElement>(".docs-tool-rail");
const mobile = matchMedia("(max-width: 700px)");
const tablet = matchMedia("(max-width: 1100px)");

// Keep the top-level Templates destination available from every reference
// article without rewriting the generated documentation pages.
const navbarLinks = document.querySelector<HTMLElement>(".navbar-links");
const mainPageLink = navbarLinks?.querySelector<HTMLAnchorElement>(
    'a[href$="index.html"]',
);
if (navbarLinks && mainPageLink && !navbarLinks.querySelector('[href*="templates.html"]')) {
    const templatesLink = document.createElement("a");
    templatesLink.href = new URL("pages/templates.html", mainPageLink.href).href;
    templatesLink.textContent = "Templates";
    navbarLinks.insertBefore(templatesLink, navbarLinks.querySelector('a[href*="documentation.html"]'));
}

function syncMenus(): void {
    if (sidebar) sidebar.open = !mobile.matches;
    if (toolsMenu) toolsMenu.open = !tablet.matches;
}

syncMenus();
mobile.addEventListener("change", syncMenus);
tablet.addEventListener("change", syncMenus);

// Expand the current chapter once. Resizing must not reset reader choices.
sidebar
    ?.querySelectorAll<HTMLDetailsElement>("details.docs-toc-node")
    .forEach((node) => {
        node.open =
            node.hasAttribute("data-open-wide") ||
            Boolean(
                node.querySelector(
                    '[aria-current="page"], [aria-current="true"]',
                ),
            );
    });

const main = document.querySelector<HTMLElement>(".docs-main");
if (main && !main.querySelector(".docs-inline-toc")) {
    const headings = [...main.querySelectorAll<HTMLHeadingElement>("h2")];
    if (headings.length > 1) {
        const sections = headings.map((heading, index) => {
            if (!heading.id) {
                let id = `section-${index + 1}`;
                while (document.getElementById(id)) id += "-heading";
                heading.id = id;
            }
            return { id: heading.id, title: heading.textContent ?? "" };
        });
        const mount = document.createElement("div");
        mount.className = "docs-react-mount";
        headings[0].before(mount);
        createRoot(mount).render(createElement(OnThisPage, { sections }));
    }
}

document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (target instanceof HTMLElement &&
            (target.isContentEditable ||
                target.closest("input, textarea, select")))
    ) {
        return;
    }
    if (event.key === "/") {
        const input = document.querySelector<HTMLInputElement>(
            "#docs-search-input, #docs-q",
        );
        if (!input) return;
        event.preventDefault();
        if (sidebar?.contains(input)) sidebar.open = true;
        input.focus();
    }
    if (event.key === "Escape" && target instanceof HTMLElement) {
        const menu = target.closest<HTMLDetailsElement>(
            ".docs-sidebar, .docs-tool-rail",
        );
        if (
            menu &&
            (mobile.matches || (menu === toolsMenu && tablet.matches))
        ) {
            menu.open = false;
            menu.querySelector<HTMLElement>(":scope > summary")?.focus();
        }
    }
});

export {};
