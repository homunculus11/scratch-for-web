import type { ReactNode } from "react";

const links = [
    ["workspace", "Main Page", "index.html"],
    ["learn", "Learn", "pages/learn.html"],
    ["templates", "Templates", "pages/templates.html"],
    ["documentation", "Documentation", "pages/documentation.html"],
] as const;

export function Navbar({
    page,
    children,
}: {
    page: (typeof links)[number][0];
    children?: ReactNode;
}) {
    const prefix = page === "workspace" ? "" : "../";
    return (
        <header className="site-header">
            <nav className="navbar" aria-label="Main navigation">
                <div className="navbar-links">
                    {links.map(([id, label, path]) => (
                        <a
                            key={id}
                            href={prefix + path}
                            aria-current={page === id ? "page" : undefined}
                        >
                            {label}
                        </a>
                    ))}
                </div>
                {children ?? <SettingsButton enabled={page === "workspace"} />}
            </nav>
        </header>
    );
}

function SettingsButton({ enabled }: { enabled: boolean }) {
    return (
        <button
            id={enabled ? "navbar-settings" : undefined}
            disabled={!enabled}
            className="settings-button"
            type="button"
            aria-label={enabled ? "Settings" : "Settings (coming soon)"}
            title={enabled ? "Settings" : "Settings (coming soon)"}
        >
            <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="m9.5 3-.5 2a7 7 0 0 0-1.7 1L5.3 5.4 3 9.4 4.5 11a7 7 0 0 0 0 2L3 14.6l2.3 4 2-.6a7 7 0 0 0 1.7 1l.5 2h5l.5-2a7 7 0 0 0 1.7-1l2 .6 2.3-4-1.5-1.6a7 7 0 0 0 0-2L21 9.4l-2.3-4-2 .6A7 7 0 0 0 15 5l-.5-2Z" />
                <circle cx="12" cy="12" r="3" />
            </svg>
        </button>
    );
}
