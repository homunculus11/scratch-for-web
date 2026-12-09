const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];

// Keep panel visibility, tab selection, and keyboard focus order in
// sync.

function selectView(selectedTab: HTMLButtonElement) {
    for (const tab of tabs) {
        const selected = tab === selectedTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute("aria-controls")!)!.hidden =
            !selected;
    }
    document.getElementById("project-preview")!.hidden =
        selectedTab.id !== "project-tab";
    document.getElementById("project-properties-toggle")!.hidden =
        selectedTab.id !== "project-tab";
}

for (const tab of tabs) {
    tab.addEventListener("click", () => selectView(tab));
    tab.addEventListener("keydown", (event) => {
        const index = tabs.indexOf(tab);
        let nextIndex;

        switch (event.key) {
            case "ArrowRight":
                nextIndex = (index + 1) % tabs.length;
                break;
            case "ArrowLeft":
                nextIndex = (index - 1 + tabs.length) % tabs.length;
                break;
            case "Home":
                nextIndex = 0;
                break;
            case "End":
                nextIndex = tabs.length - 1;
                break;
            default:
                return;
        }

        event.preventDefault();
        selectView(tabs[nextIndex]);
        tabs[nextIndex].focus();
    });
}
