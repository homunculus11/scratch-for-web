// Project-owned explanations and finite-value controls; source
// references are in README.
export const propertyHelp = (() => {
    const descriptions: Record<string, string> = {
        class: "Space-separated names used by CSS to style this element. The first class is edited here; elements sharing it share its styles. Example: card featured.",
        id: "A unique identifier within this page. Links can jump to it with #your-id, and CSS can select it with #your-id.",
        title: "Extra advisory text that browsers commonly show when the visitor hovers over the element. It does not replace an accessible label.",
        lang: "Language of this content, such as en, ro, or fr. Helps screen readers choose pronunciation.",
        dir: "Base text direction: ltr for left-to-right, rtl for right-to-left, or auto to infer it from the text.",
        autofocus:
            "Requests focus when the page loads. Use sparingly: unexpected focus changes can interrupt keyboard and screen-reader users.",
        autocorrect:
            "Hints whether the browser should correct spelling as the visitor types into editable content.",
        nonce: "A server-issued security token used by a Content Security Policy. This editor does not generate or manage security tokens.",
        is: "The registered name of a customized built-in web component. Requires supporting JavaScript on the exported site; scripts do not run in this preview.",
        exportparts:
            "Exposes named parts from a nested shadow tree for styling. Example: internal-name: external-name; relevant to web components.",
        writingsuggestions:
            "Allows or disables browser-provided writing suggestions in editable content, where supported.",
        role: "Accessibility role describing what this element does, such as note or navigation. A role alone does not add keyboard behavior.",
        "aria-label":
            "Accessible name announced by assistive technology. Use it when visible text does not adequately name the element.",
        "aria-describedby":
            "Space-separated IDs of other elements that provide a longer accessible description.",
        tabindex:
            "Keyboard focus order. Use 0 for normal tab order or -1 for programmatic focus; avoid positive values that reorder navigation.",
        hidden: "Hides this element. until-found lets browser find-in-page or fragment navigation reveal it where supported. Hidden elements must be restored through Code if they cannot be selected.",
        inert: "Makes this element and its descendants non-interactive and removes them from keyboard focus and the accessibility tree.",
        contenteditable:
            "Allows visitors to edit content: true enables rich text, plaintext-only allows text only, false prevents editing. Preview edits are not automatically saved.",
        draggable:
            "Controls native browser dragging on the exported site. The editor uses its own dragging behavior while you design.",
        spellcheck:
            "Hints whether editable text should be checked for spelling. Actual behavior depends on the browser and language.",
        translate:
            "Tells translation tools whether to translate this content. Use no for text such as names that should stay unchanged.",
        accesskey:
            "A character used as a browser-specific keyboard shortcut. Activation keys vary and can conflict with existing shortcuts.",
        autocapitalize:
            "Hints how typed text should be capitalized: none, sentences, words, or characters. Mainly affects virtual keyboards.",
        inputmode:
            "Hints which virtual keyboard to show for editable content, such as numeric or email. It does not validate the input.",
        enterkeyhint:
            "Suggests a label for the virtual keyboard Enter key, such as next, search, or send. It does not implement that action.",
        slot: "Name of the slot this element fills inside a web component. Must match a slot in the component's shadow tree.",
        part: "Space-separated names exposing this element for styling through ::part() inside a web component.",
        popover:
            "Marks content as a popover: auto uses light dismissal, manual needs explicit control, and hint is for transient hints where supported. Requires an opener on the exported site.",
        itemid: "Global identifier, usually a URL, for a microdata item. Used with itemscope and itemtype.",
        itemprop:
            "Space-separated property names describing this content in a microdata item, such as name or description.",
        itemref:
            "Space-separated IDs of elements elsewhere on the page that contribute properties to this microdata item.",
        itemscope:
            "Starts a microdata item containing structured information. Pair it with itemtype to identify the vocabulary.",
        itemtype:
            "Space-separated vocabulary URLs describing a microdata item, for example https://schema.org/Person. Requires itemscope.",
        target: "Where a link opens: _self for this tab, _blank for a new tab, or a named browsing context. Navigation is disabled in preview.",
        rel: "Space-separated relationships between this page and the linked destination, such as noopener, noreferrer, or nofollow.",
        download:
            "Suggests downloading the link target. Enter true for no suggested name, or a filename. Usually limited to same-origin, blob, or data URLs.",
        hreflang:
            "Language of the link destination, such as en or ro. This is a hint and does not translate the page.",
        type: "Hint about the destination's MIME type, such as application/pdf. It does not convert the linked file.",
        referrerpolicy:
            "Controls which address details are sent as the referrer when following this link. no-referrer sends none; unsafe-url exposes more address information.",
        ping: "Space-separated URLs notified when the link is followed. These can track clicks; notifications are not sent by this preview.",
        text: "Visible text inside this element. Available only for leaf elements so editing does not remove nested markup; use Code for mixed content.",
        href: "The link destination: a relative page, #section, https:// address, mailto: email, or tel: number. Preview prevents navigation.",
        width: "Horizontal size, for example 240px, 50%, or auto. Percentages use the containing block. Pixel resizing is limited by the parent; blank removes the generated declaration.",
        height: "Vertical size, for example 120px or auto. Percentage heights need a definite parent height. Pixel resizing is limited by the parent; blank removes the generated declaration.",
        display:
            "How this element participates in layout. block starts a block, inline flows with text, flex and grid arrange children, and none hides it.",
        position:
            "Positioning scheme. relative offsets from normal flow; absolute uses a containing block; fixed uses a viewport or containing block; sticky sticks within its scroll container.",
        "z-index":
            "Stacking order inside a stacking context. Larger numbers usually paint above smaller ones; parent stacking contexts still constrain the result.",
        margin: "Space outside the border. One to four values set all sides or top/right/bottom/left. Example: 8px 16px. Margins can collapse in block layout.",
        "margin-top":
            "Space above the border. Enter 12px, 1rem, or another CSS length.",
        "margin-right":
            "Space to the right. Enter 12px, 1rem, or another CSS length.",
        "margin-bottom":
            "Space below the border. Enter 12px, 1rem, or another CSS length.",
        "margin-left":
            "Space to the left. Enter 12px, 1rem, or another CSS length.",
        padding:
            "Space between content and border. One to four values set all sides or top/right/bottom/left. Example: 12px 20px.",
        "padding-top":
            "Inner space above. Enter a length such as 12px or 1rem.",
        "padding-right":
            "Inner space on the right. Enter a length such as 12px or 1rem.",
        "padding-bottom":
            "Inner space below. Enter a length such as 12px or 1rem.",
        "padding-left":
            "Inner space on the left. Enter a length such as 12px or 1rem.",
        "border-width":
            "Thickness of the border. A positive width uses a solid line when no border style is set.",
        "border-color":
            "Color of the border. Choose from the color swatch or type any CSS color value.",
        gap: "Spacing between flex or grid items. One value sets both axes; two values set row and column gaps. Example: 12px 24px.",
        "flex-direction":
            "Direction of the main axis in a flex container: row, column, or their reversed versions. Requires display: flex or inline-flex.",
        "flex-wrap":
            "Whether flex items stay on one line or wrap onto additional lines. wrap-reverse reverses the cross-axis stacking direction.",
        "justify-content":
            "Distributes free space along the main axis of flex layout or the inline axis of grid, such as center or space-between.",
        "align-items":
            "Default cross-axis alignment for children in flex or grid layout, such as stretch, center, or baseline.",
        "align-content":
            "Distributes groups of lines or grid tracks within spare container space. In flex layout it matters when there are multiple lines.",
        "align-self":
            "Overrides align-items for this individual flex or grid item. auto uses its parent's alignment.",
        "flex-grow":
            "Share of spare space this flex item receives. 0 does not grow; 1 shares spare space equally with other items set to 1.",
        "flex-shrink":
            "Relative shrinking factor when flex items do not fit. 0 prevents shrinking; the default is 1.",
        "flex-basis":
            "Initial main-axis size of a flex item before free space is distributed. Use auto, a length, or a percentage.",
        order: "Visual order of a flex or grid item. Lower numbers appear first; document and keyboard order do not change.",
        "grid-template-columns":
            "Widths of grid columns. Example: 1fr 1fr for two equal columns, or repeat(3, 1fr). Requires a grid container.",
        "grid-template-rows":
            "Heights of grid rows. Example: auto 1fr auto. Requires a grid container.",
        "grid-column":
            "Column lines this grid item spans. Example: 1 / 3 or span 2. Requires a grid parent.",
        "grid-row":
            "Row lines this grid item spans. Example: 1 / 3 or span 2. Requires a grid parent.",
        "aspect-ratio":
            "Preferred width-to-height ratio, such as 16 / 9 or 1. Most useful when at least one dimension is automatic.",
        color: "Foreground text color, such as #374151, rgb(55 65 81), or a CSS color name.",
        "font-family":
            "Preferred fonts in order, ending with a generic fallback. Example: Arial, sans-serif. Remote fonts are not loaded in preview.",
        "font-size":
            "Size of the text, such as 16px, 1rem, or 120%. Relative units can scale with the page or parent font.",
        "font-weight":
            "Text thickness: normal, bold, relative keywords, or a numeric weight from 1 to 1000. Results depend on the font.",
        "font-style":
            "Normal, italic, or oblique text. Oblique can also take an angle, so this field accepts custom CSS values.",
        "line-height":
            "Height of each text line. A unitless value such as 1.5 scales with the element's font size.",
        "letter-spacing":
            "Extra space between characters. Example: 0.05em. normal uses the font's default spacing.",
        "word-spacing":
            "Extra space between words, such as 2px or normal. It does not control line spacing.",
        "text-align":
            "Alignment of inline content within its block. start and end follow text direction; justify distributes word spacing.",
        "text-decoration":
            "Decorations such as underline or line-through, with optional style and color. Example: underline dotted #777.",
        "text-transform":
            "Changes displayed capitalization without rewriting source text, such as uppercase or capitalize.",
        "text-indent":
            "Indent of a block's first line. Example: 2em. Additional hanging and each-line keywords are supported by some browsers.",
        "white-space":
            "Controls collapsing of spaces and wrapping. normal wraps and collapses; pre preserves spaces; pre-wrap preserves spaces while wrapping.",
        "word-break":
            "Controls breaks within words. normal uses language rules; break-all permits breaks between characters; keep-all preserves some word sequences.",
        "background-color":
            "Color painted behind the content and padding. Use a CSS color, including transparent.",
        "background-image":
            "Background image or gradient, for example linear-gradient(#fff, #ddd). External image loading is restricted in preview.",
        "background-size":
            "Size of background images: cover fills the box, contain fits the whole image, or use lengths and percentages.",
        "background-position":
            "Where a background image is positioned, such as center, left top, or 50% 25%.",
        border: "Border width, style, and color. Example: 1px solid #d1d5db. A visible border usually needs a style such as solid.",
        "border-radius":
            "Rounds the corners. Use lengths or percentages, such as 8px or 50%; multiple values can control individual corners.",
        "box-shadow":
            "Shadow around the box. Example: 0 4px 12px #0002. Parent clipping may hide shadows extending outside a container.",
        opacity:
            "Transparency of the entire element, including children: 0 is invisible, 1 is opaque, and 0.5 is halfway.",
        cursor: "Pointer appearance while hovering, such as pointer or help. Custom image cursors require a fallback keyword and may be blocked in preview.",
        visibility:
            "Visibility without normally removing layout space. hidden hides the element; collapse has special behavior for table rows and some other layouts.",
        "extra-attributes":
            'Additional HTML attributes as a JSON object, for example {"data-section": "intro"}. Empty string represents a present boolean attribute. Event handlers stay in Code.',
        "extra-css":
            "Extra CSS declarations for this class, for example overflow-y: auto;. Use property: value; syntax. Parent containment may override some layout settings.",
    };
    for (const side of ["top", "right", "bottom", "left"])
        descriptions[side] =
            `Offset from the ${side} edge for positioned elements. Use a length, percentage, or auto; static positioning ignores it.`;
    for (const axis of ["width", "height"]) {
        descriptions["min-" + axis] =
            `Minimum ${axis}, such as 100px or 20%. Can override an ordinary ${axis}; editor parent-boundary rules may take precedence.`;
        descriptions["max-" + axis] =
            `Maximum ${axis}, such as 600px or 100%. none removes the maximum; editor parent-boundary rules may take precedence.`;
    }
    const attributes: Record<string, string[]> = {
        autofocus: ["true"],
        inert: ["true"],
        itemscope: ["true"],
        dir: ["ltr", "rtl", "auto"],
        hidden: ["true", "until-found"],
        contenteditable: ["true", "false", "plaintext-only"],
        draggable: ["true", "false"],
        spellcheck: ["true", "false"],
        translate: ["yes", "no"],
        autocorrect: ["on", "off"],
        writingsuggestions: ["true", "false"],
        autocapitalize: [
            "none",
            "off",
            "sentences",
            "on",
            "words",
            "characters",
        ],
        inputmode: [
            "none",
            "text",
            "decimal",
            "numeric",
            "tel",
            "search",
            "email",
            "url",
        ],
        enterkeyhint: [
            "enter",
            "done",
            "go",
            "next",
            "previous",
            "search",
            "send",
        ],
        popover: ["auto", "manual", "hint"],
        referrerpolicy: [
            "no-referrer",
            "no-referrer-when-downgrade",
            "origin",
            "origin-when-cross-origin",
            "same-origin",
            "strict-origin",
            "strict-origin-when-cross-origin",
            "unsafe-url",
        ],
    };
    const styles: Record<string, string[]> = {
        position: ["static", "relative", "absolute", "fixed", "sticky"],
        "flex-direction": ["row", "row-reverse", "column", "column-reverse"],
        "flex-wrap": ["nowrap", "wrap", "wrap-reverse"],
        visibility: ["visible", "hidden", "collapse"],
        "word-break": [
            "normal",
            "break-all",
            "keep-all",
            "auto-phrase",
            "break-word",
        ],
        "text-align": [
            "start",
            "end",
            "left",
            "right",
            "center",
            "justify",
            "match-parent",
            "justify-all",
        ],
        "text-transform": [
            "none",
            "capitalize",
            "uppercase",
            "lowercase",
            "full-width",
            "full-size-kana",
            "math-auto",
            "capitalize full-width",
            "uppercase full-width",
            "lowercase full-width",
            "full-width full-size-kana",
        ],
    };
    let sequence = 0,
        active: HTMLElement | null = null,
        hideTimer: ReturnType<typeof setTimeout> | undefined;
    // Dismiss the current helper and cancel any pending hover
    // dismissal.
    function close() {
        clearTimeout(hideTimer);
        if (active) active.hidden = true;
        active = null;
    }
    // Connect a labeled info button and viewport-positioned tooltip to
    // a field.
    function attach(
        label: HTMLLabelElement,
        control: HTMLElement,
        key: string,
    ) {
        const header = document.createElement("div");
        header.className = "property-label";
        label.before(header);
        header.append(label);
        if (!control.id) control.id = "property-control-" + ++sequence;
        label.htmlFor = control.id;
        const wrap = document.createElement("span");
        wrap.className = "property-help";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "property-help-button";
        button.setAttribute("aria-label", "Help for " + label.textContent);
        const icon = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg",
        );
        icon.setAttribute("viewBox", "0 0 20 20");
        icon.setAttribute("aria-hidden", "true");
        const path = document.createElementNS(icon.namespaceURI, "path");
        path.setAttribute(
            "d",
            "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16M10 9v5M10 6v.2",
        );
        icon.append(path);
        button.append(icon);
        const tip = document.createElement("span");
        tip.className = "property-tooltip";
        tip.id = "property-tip-" + ++sequence;
        tip.setAttribute("role", "tooltip");
        tip.hidden = true;
        tip.textContent = descriptions[key];
        button.setAttribute("aria-describedby", tip.id);
        control.setAttribute("aria-describedby", tip.id);
        wrap.append(button, tip);
        header.append(wrap);
        const show = () => {
            close();
            if (!button.isConnected) return;
            active = tip;
            tip.hidden = false;
            const r = button.getBoundingClientRect();
            const width = tip.getBoundingClientRect().width;
            tip.style.left =
                Math.max(
                    8,
                    Math.min(r.right - width, innerWidth - width - 8),
                ) + "px";
            const h = tip.getBoundingClientRect().height;
            tip.style.top =
                (r.bottom + h + 10 <= innerHeight
                    ? r.bottom + 6
                    : Math.max(8, r.top - h - 6)) + "px";
        };
        wrap.addEventListener("mouseleave", () => {
            hideTimer = setTimeout(close, 120);
        });
        tip.addEventListener("mouseenter", () => clearTimeout(hideTimer));
        button.addEventListener("mouseenter", show);
        button.addEventListener("focus", show);
        button.addEventListener("blur", close);
        button.addEventListener("click", show);
    }
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") close();
    });
    document.addEventListener("pointerdown", (event) => {
        if (!(
            event.target instanceof Element &&
            event.target.closest(".property-help")
        ))
            close();
    });
    document.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return {
        attach,
        close,
        descriptions,
        options(type: string, key: string) {
            if (type === "attribute") return attributes[key];
            if (type === "style" && styles[key])
                return [
                    ...styles[key],
                    "inherit",
                    "initial",
                    "unset",
                    "revert",
                    "revert-layer",
                ];
        },
    };
})();
