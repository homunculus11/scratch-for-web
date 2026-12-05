"use strict";

(() => {
  const $ = (id) => document.getElementById(id);
  const workspace = window.codeWorkspace;
  let fileId = null, source = "", model = null, elements = [], selected = -1;
  let preview = false, signature = "", dragged = null, queued = false, writing = false;
  const frame = $("project-frame");
  const message = (text) => { $("project-status").textContent = text; };
  const excluded = new Set(["SCRIPT", "STYLE", "LINK", "META", "TITLE", "BASE", "NOSCRIPT", "TEMPLATE"]);
  const voids = new Set(["AREA", "BASE", "BR", "COL", "EMBED", "HR", "IMG", "INPUT", "LINK", "META", "PARAM", "SOURCE", "TRACK", "WBR"]);
  const containers = new Set(["BODY", "DIV", "SECTION", "MAIN", "ARTICLE", "ASIDE", "HEADER", "FOOTER", "NAV", "LI", "TD", "TH", "FORM", "FIGURE", "BLOCKQUOTE"]);
  const editable = (el) => el && !excluded.has(el.tagName);
  const safeLink = (href) => {
    try { return !/[\u0000-\u0020]/.test(href) && ["http:", "https:", "mailto:", "tel:"].includes(new URL(href || "#", "https://workspace.invalid/").protocol); }
    catch { return false; }
  };
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; refresh(); });
  }
  function refresh(force = false) {
    if (writing) return;
    const state = workspace.snapshot();
    const htmlFiles = state.files.filter((file) => /\.html?$/i.test(file.name));
    const active = htmlFiles.find((file) => file.id === state.activeId);
    if (active) fileId = active.id;
    if (!htmlFiles.some((file) => file.id === fileId)) fileId = htmlFiles.find((file) => file.name.toLowerCase() === "index.html")?.id || htmlFiles[0]?.id || null;
    $("project-file").replaceChildren();
    for (const file of htmlFiles) { const option = document.createElement("option"); option.value = file.id; option.textContent = file.name; $("project-file").append(option); }
    $("project-file").value = fileId || "";
    $("project-file").disabled = !htmlFiles.length;
    $("project-create").hidden = state.files.some((file) => file.name.toLowerCase() === "index.html");
    $("project-create").disabled = state.blocked;
    $("project-empty").hidden = !!fileId;
    $("project-layout").hidden = !fileId;
    document.querySelectorAll("[data-add-tag], #project-undo, #project-redo").forEach((el) => { el.disabled = !fileId || state.blocked; });
    const history = workspace.historyState(fileId);
    $("project-undo").disabled = state.blocked || !history.undo;
    $("project-redo").disabled = state.blocked || !history.redo;
    const file = state.files.find((item) => item.id === fileId);
    const next = JSON.stringify([file, state.files.filter((item) => /\.css$/i.test(item.name)), state.blocked]);
    if (!force && signature === next) return;
    if (model && source !== file?.content) selected = -1;
    signature = next; source = file?.content || "";
    if (!file) { model = null; frame.srcdoc = ""; message("Choose or create an HTML file to begin."); return; }
    model = new DOMParser().parseFromString(source, "text/html");
    elements = [...model.body.querySelectorAll("*")].filter(editable);
    if (!elements[selected]) selected = -1;
    renderTree(); inspector(); renderFrame(state.files, file.name);
    message(state.blocked ? "Workspace changed elsewhere or storage is unreadable. Reload before editing." : "Editing " + file.name + " · changes sync with Code. Scripts are disabled in preview.");
  }
  function renderTree() {
    const tree = $("project-tree"); tree.replaceChildren();
    function branch(parent, target) {
      for (const el of parent.children) {
        if (!editable(el)) continue;
        const index = elements.indexOf(el), li = document.createElement("li"), button = document.createElement("button");
        button.className = "builder-tree-item"; button.textContent = "<" + el.localName + ">" + (el.id ? " #" + el.id : "");
        button.setAttribute("aria-pressed", String(index === selected)); button.draggable = true;
        button.addEventListener("click", () => select(index));
        button.addEventListener("dragstart", (event) => startDrag(event, { index }));
        button.addEventListener("dragover", (event) => event.preventDefault());
        button.addEventListener("drop", (event) => { event.preventDefault(); event.stopPropagation(); drop(index); });
        li.append(button); target.append(li);
        if (el.children.length) { const nested = document.createElement("ul"); li.append(nested); branch(el, nested); }
      }
    }
    branch(model.body, tree);
  }
  function select(index) {
    selected = index; renderTree(); inspector(); decorate();
  }
  function inspector() {
    const el = elements[selected];
    $("project-properties").hidden = !el; $("project-hint").hidden = !!el;
    $("project-error").textContent = "";
    if (!el) return;
    $("project-tag").textContent = "<" + el.localName + ">";
    $("project-text").value = el.textContent;
    $("project-text").disabled = el.children.length > 0 || voids.has(el.tagName);
    $("project-link").hidden = el.tagName !== "A";
    $("project-href").value = el.getAttribute("href") || "";
    for (const size of ["width", "height"]) $("project-" + size).value = /^\d+(\.\d+)?px$/.test(el.style[size]) ? parseFloat(el.style[size]) : "";
  }
  function serialize() {
    const indent = " ".repeat(workspace.snapshot().indentSize);
    // Add indentation only to structural, element-only blocks. Preserve mixed text,
    // inline spacing, preformatted content, scripts, and CSS verbatim.
    const blocks = new Set(["HTML", "HEAD", "BODY", "DIV", "MAIN", "SECTION", "ARTICLE", "HEADER", "FOOTER", "NAV", "ASIDE", "UL", "OL", "TABLE", "TBODY", "THEAD", "TR", "FORM"]);
    function format(el, depth) {
      if (!blocks.has(el.tagName) || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return el.outerHTML;
      if (el.children.length > 1 && [...el.children].every((child) => ["SPAN", "A", "STRONG", "EM", "B", "I"].includes(child.tagName))) return el.outerHTML;
      const shell = el.cloneNode(false).outerHTML;
      const open = shell.slice(0, shell.indexOf(">") + 1);
      const parts = [...el.childNodes].filter((n) => n.nodeType !== 3 || n.textContent.trim()).map((n) => indent.repeat(depth + 1) + (n.nodeType === 1 ? format(n, depth + 1) : "<!--" + n.textContent + "-->"));
      return open + (parts.length ? "\n" + parts.join("\n") + "\n" + indent.repeat(depth) : "") + "</" + el.localName + ">";
    }
    const doctype = model.doctype ? new XMLSerializer().serializeToString(model.doctype) + "\n" : "<!DOCTYPE html>\n";
    return doctype + format(model.documentElement, 0) + "\n";
  }
  function commit() {
    if (!model) return;
    const content = serialize(); writing = true;
    const okay = workspace.update(fileId, content, source); writing = false;
    if (!okay) { message("The file changed or is unavailable. Refreshing before another edit."); refresh(true); return; }
    source = content; signature = ""; refresh(true);
  }
  function mutate(action) {
    if (!model || workspace.snapshot().blocked) return;
    action(); commit();
  }
  function add(tag, parent) {
    const el = model.createElement(tag);
    if (tag === "div") { el.style.minHeight = "80px"; el.style.padding = "16px"; }
    else el.textContent = tag === "p" ? "Your paragraph" : "Your link";
    if (tag === "a") el.setAttribute("href", "#");
    (parent || model.body).append(el);
    elements = [...model.body.querySelectorAll("*")].filter(editable); selected = elements.indexOf(el);
    return el;
  }
  function startDrag(event, value) {
    dragged = value; event.stopPropagation(); event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", "website-element");
  }
  function drop(index) {
    if (!dragged || !model) return;
    const payload = dragged; dragged = null;
    let target = index < 0 ? model.body : elements[index];
    const mode = index < 0 ? "inside" : $("project-drop").value;
    if (!target || (mode === "inside" && !containers.has(target.tagName))) { message("Choose Before/After to place beside this element, or drop inside a container."); return; }
    const moving = payload.tag ? null : elements[payload.index];
    if (moving && (moving === target || moving.contains(target))) { message("An element cannot be placed inside itself."); return; }
    mutate(() => {
      const el = moving || add(payload.tag, model.body);
      if (mode === "before") target.before(el);
      else if (mode === "after") target.after(el);
      else target.append(el);
      elements = [...model.body.querySelectorAll("*")].filter(editable); selected = elements.indexOf(el);
    });
  }
  function renderFrame(files, name) {
    const clone = model.cloneNode(true);
    // Editing markers exist only in the isolated render copy, never in Code.
    const sourceAll = [...model.body.querySelectorAll("*")];
    const cloneAll = [...clone.body.querySelectorAll("*")];
    sourceAll.forEach((el, i) => { const index = elements.indexOf(el); if (index >= 0) cloneAll[i].setAttribute("data-workspace-element", String(index)); });
    clone.querySelectorAll("script, iframe, object, embed, base, meta[http-equiv]").forEach((el) => el.remove());
    clone.querySelectorAll("*").forEach((el) => { for (const attr of [...el.attributes]) if (/^on/i.test(attr.name)) el.removeAttribute(attr.name); });
    clone.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
      try {
        const resolved = new URL(link.getAttribute("href"), "https://workspace.invalid/" + name);
        const file = resolved.origin === "https://workspace.invalid" && files.find((item) => item.name === decodeURIComponent(resolved.pathname.slice(1)));
        if (file) { const style = clone.createElement("style"); style.textContent = file.content; link.replaceWith(style); }
        else link.remove();
      } catch { link.remove(); }
    });
    const policy = clone.createElement("meta"); policy.httpEquiv = "Content-Security-Policy";
    policy.content = "default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'";
    clone.head.prepend(policy);
    if (!preview) {
      const style = clone.createElement("style");
      style.textContent = '[data-workspace-element]{outline:1px dashed #bdc6d3;outline-offset:-1px;cursor:grab}body{min-height:90vh} [data-workspace-element]:empty{min-width:24px;min-height:24px}';
      clone.head.append(style);
    }
    frame.srcdoc = "<!doctype html>" + clone.documentElement.outerHTML;
  }
  function decorate() {
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.querySelectorAll('[data-editor-overlay]').forEach((el) => el.remove());
    if (preview || selected < 0) return;
    const target = doc.querySelector('[data-workspace-element="' + selected + '"]');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const overlay = doc.createElement("div"); overlay.dataset.editorOverlay = "";
    overlay.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #536b95;box-sizing:border-box;left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px';
    const handle = doc.createElement("button"); handle.type = "button"; handle.textContent = "↘"; handle.setAttribute("aria-label", "Resize selected element");
    handle.style.cssText = 'position:absolute;right:-9px;bottom:-9px;width:20px;height:20px;border:1px solid #536b95;background:white;color:#304767;cursor:nwse-resize;pointer-events:auto;touch-action:none';
    const badge = doc.createElement("span"); badge.textContent = "<" + elements[selected].localName + ">";
    badge.style.cssText = 'position:absolute;top:-20px;left:-2px;background:#536b95;color:white;font:12px monospace;padding:2px 5px';
    overlay.append(badge, handle); doc.body.append(overlay);
    handle.addEventListener("pointerdown", (event) => {
      if (workspace.snapshot().blocked) return;
      event.preventDefault(); event.stopPropagation(); handle.setPointerCapture(event.pointerId);
      const startX = event.clientX, startY = event.clientY, element = elements[selected];
      let width = rect.width, height = rect.height;
      const move = (e) => {
        width = Math.max(1, Math.min(10000, Math.round(rect.width + e.clientX - startX)));
        height = Math.max(1, Math.min(10000, Math.round(rect.height + e.clientY - startY)));
        target.style.setProperty("width", width + "px", "important"); target.style.setProperty("height", height + "px", "important"); target.style.boxSizing = "border-box"; target.style.display = "block";
        overlay.style.width = width + "px"; overlay.style.height = height + "px";
      };
      const finish = () => { handle.removeEventListener("pointermove", move); mutate(() => setSize(element, width, height)); };
      handle.addEventListener("pointermove", move); handle.addEventListener("pointerup", finish, { once: true });
      handle.addEventListener("pointercancel", () => { handle.removeEventListener("pointermove", move); refresh(true); }, { once: true });
    });
  }
  function setSize(el, width, height) {
    for (const [name, value] of [["width", width], ["height", height]]) { if (value) el.style.setProperty(name, value + "px", "important"); else el.style.removeProperty(name); }
    if (width || height) el.style.boxSizing = "border-box";
    if (["A", "SPAN", "B", "STRONG", "EM", "I", "LABEL"].includes(el.tagName)) el.style.display = "inline-block";
  }
  frame.addEventListener("load", () => {
    const doc = frame.contentDocument; if (!doc) return;
    doc.addEventListener("submit", (event) => event.preventDefault(), true);
    doc.addEventListener("click", (event) => {
      if (event.target.closest('[data-editor-overlay]')) return;
      if (event.target.closest("a")) event.preventDefault();
      if (preview) return;
      event.preventDefault(); const target = event.target.closest("[data-workspace-element]"); select(target ? Number(target.dataset.workspaceElement) : -1);
    }, true);
    if (!preview) {
      doc.querySelectorAll('[data-workspace-element]').forEach((el) => {
        el.draggable = true;
        el.addEventListener("dragstart", (event) => startDrag(event, { index: Number(el.dataset.workspaceElement) }));
      });
      doc.addEventListener("dragover", (event) => event.preventDefault());
      doc.addEventListener("drop", (event) => { event.preventDefault(); const target = event.target.closest('[data-workspace-element]'); drop(target ? Number(target.dataset.workspaceElement) : -1); });
      doc.addEventListener("scroll", decorate, true);
    }
    decorate();
  });
  window.addEventListener("resize", decorate);
  document.querySelectorAll('[data-add-tag]').forEach((button) => {
    button.addEventListener("click", () => mutate(() => { const target = elements[selected]; add(button.dataset.addTag, target && containers.has(target.tagName) ? target : target?.parentElement || model.body); }));
    button.addEventListener("dragstart", (event) => startDrag(event, { tag: button.dataset.addTag }));
  });
  $("project-root").addEventListener("click", () => select(-1));
  $("project-root").addEventListener("dragover", (event) => event.preventDefault());
  $("project-root").addEventListener("drop", (event) => { event.preventDefault(); drop(-1); });
  $("project-file").addEventListener("change", () => { fileId = $("project-file").value; selected = -1; workspace.select(fileId); refresh(true); });
  $("project-create").addEventListener("click", () => { if (!workspace.createIndex()) message("Cannot create index.html: resolve a naming conflict or storage issue first."); });
  $("project-preview").addEventListener("click", () => { preview = !preview; $("project-preview").textContent = preview ? "Back to editing" : "Preview website"; $("project-preview").setAttribute("aria-pressed", String(preview)); $("project-layout").classList.toggle("preview-only", preview); refresh(true); });
  $("project-properties").addEventListener("submit", (event) => {
    event.preventDefault(); const el = elements[selected]; if (!el) return;
    const href = $("project-href").value.trim();
    if (el.tagName === "A" && !safeLink(href)) { $("project-error").textContent = "Use a web address, relative path, #anchor, mailto: or tel: link."; return; }
    mutate(() => { if (!el.children.length && !voids.has(el.tagName)) el.textContent = $("project-text").value; if (el.tagName === "A") el.setAttribute("href", href || "#"); setSize(el, Number($("project-width").value), Number($("project-height").value)); });
  });
  $("project-remove").addEventListener("click", () => mutate(() => { elements[selected]?.remove(); selected = -1; }));
  for (const [id, direction] of [["project-up", -1], ["project-down", 1]]) $(id).addEventListener("click", () => mutate(() => { const el = elements[selected]; if (!el) return; const sibling = direction < 0 ? el.previousElementSibling : el.nextElementSibling; if (sibling) direction < 0 ? sibling.before(el) : sibling.after(el); selected = -1; }));
  for (const [id, redo] of [["project-undo", false], ["project-redo", true]]) $(id).addEventListener("click", () => { if (fileId) { workspace.select(fileId); workspace.history(redo); refresh(true); } });
  window.addEventListener("workspace-change", schedule);
  new MutationObserver(() => { if (!$("project-view").hidden) refresh(true); }).observe($("project-view"), { attributes: true, attributeFilter: ["hidden"] });
  refresh();
})();
