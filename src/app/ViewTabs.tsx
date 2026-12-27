import { useRef, type KeyboardEvent } from "react";

const views = ["project", "code"] as const;
export type View = (typeof views)[number];

export function ViewTabs({
    view,
    onSelect,
}: {
    view: View;
    onSelect: (view: View) => void;
}) {
    const buttons = useRef<Partial<Record<View, HTMLButtonElement>>>({});

    function moveFocus(
        event: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) {
        let next: View;
        switch (event.key) {
            case "ArrowLeft":
                next = views[(index + views.length - 1) % views.length];
                break;
            case "ArrowRight":
                next = views[(index + 1) % views.length];
                break;
            case "Home":
                next = views[0];
                break;
            case "End":
                next = views[views.length - 1];
                break;
            default:
                return;
        }
        event.preventDefault();
        onSelect(next);
        buttons.current[next]?.focus();
    }

    return (
        <div
            className="view-switcher"
            role="tablist"
            aria-label="Workspace view"
        >
            {views.map((id, index) => (
                <button
                    key={id}
                    ref={(button) => {
                        if (button) buttons.current[id] = button;
                        else delete buttons.current[id];
                    }}
                    id={id + "-tab"}
                    className="view-tab"
                    type="button"
                    role="tab"
                    aria-controls={id + "-view"}
                    aria-selected={view === id}
                    tabIndex={view === id ? 0 : -1}
                    onClick={() => onSelect(id)}
                    onKeyDown={(event) => moveFocus(event, index)}
                >
                    {id === "project" ? "Project" : "Code"}
                </button>
            ))}
        </div>
    );
}
