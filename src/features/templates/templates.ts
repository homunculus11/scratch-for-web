const COFFEE_SHOP_TEMPLATE = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Good coffee, warm pastries, and a little room to slow down at Copper & Bloom Coffee.">
  <title>Copper & Bloom Coffee</title>
  <style>
    :root{font-family:Arial,Helvetica,sans-serif;color:#33251d;background:#fbf7f1;font-synthesis:none;--brown:#51382b;--rust:#b96f4d;--sage:#7a866c;--cream:#fbf7f1;--ink:#33251d}*{box-sizing:border-box}body{margin:0}a{color:inherit;text-decoration:none}.site-header{height:76px;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 clamp(22px,7vw,104px);background:var(--cream)}.brand{display:flex;align-items:center;gap:10px;font-family:Georgia,serif;font-size:1.15rem;font-weight:700;letter-spacing:-.03em}.brand-mark{width:36px;height:36px;display:grid;place-items:center;border-radius:50%;background:#ead9c4}.brand-mark svg{width:24px}.top-nav{display:flex;align-items:center;gap:30px;color:#65594f;font-size:.78rem;font-weight:700}.top-nav .visit-link{padding:11px 16px;border-radius:4px;color:white;background:var(--brown)}.hero{position:relative;min-height:480px;display:grid;grid-template-columns:1fr 1fr;align-items:center;overflow:hidden;padding:58px clamp(22px,10vw,148px);color:#fff9f2;background:var(--brown)}.hero-copy{position:relative;z-index:1;max-width:520px}.eyebrow{margin:0 0 17px;color:#e4b798;font-size:.68rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase}.hero h1{margin:0;font-family:Georgia,serif;font-size:clamp(3rem,6.4vw,5.7rem);font-weight:500;letter-spacing:-.065em;line-height:.98}.hero-copy>p:not(.eyebrow){max-width:390px;margin:20px 0 26px;color:#e5d6c9;font-size:.96rem;line-height:1.75}.hero-cta{display:inline-block;padding:13px 18px;border:1px solid #e5c3a7;border-radius:3px;color:#35251d;background:#f1d6bc;font-size:.76rem;font-weight:700}.hero-art{position:relative;min-height:350px;display:grid;place-items:center}.hero-art:before{position:absolute;width:min(31vw,370px);aspect-ratio:1;border:1px solid rgb(247 227 207 / 25%);border-radius:50%;content:""}.hero-art:after{position:absolute;width:min(24vw,285px);aspect-ratio:1;border:1px solid rgb(247 227 207 / 18%);border-radius:50%;content:""}.cup{position:relative;z-index:1;width:min(230px,65%);filter:drop-shadow(0 22px 30px rgb(0 0 0 / 20%));transform:rotate(-7deg)}.steam{position:absolute;top:28px;left:51%;width:65px;height:92px;border-left:2px solid #d7ad8d;border-radius:50%;opacity:.65;transform:rotate(18deg)}.steam.second{top:45px;left:61%;height:74px;transform:rotate(-16deg)}.hero-stamp{position:absolute;right:4%;bottom:13%;width:92px;height:92px;display:grid;place-items:center;border:1px solid #d5ad8c;border-radius:50%;color:#e9c8aa;font-family:Georgia,serif;font-size:.72rem;line-height:1.35;text-align:center;transform:rotate(12deg)}.section{padding:72px clamp(22px,10vw,148px)}.section-heading{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:27px}.section-heading h2,.story h2{margin:0;font-family:Georgia,serif;font-size:clamp(2rem,4vw,3.1rem);font-weight:500;letter-spacing:-.05em}.section-heading p{max-width:320px;margin:0;color:#7c7168;font-size:.85rem;line-height:1.55}.menu-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.menu-card{min-height:210px;padding:22px;border:1px solid #e8dfd5;background:#fffdf9}.menu-number{color:#ad7455;font-family:Georgia,serif;font-size:.85rem}.menu-card h3{margin:25px 0 8px;font-family:Georgia,serif;font-size:1.35rem;font-weight:500}.menu-card p{max-width:260px;margin:0;color:#766d65;font-size:.84rem;line-height:1.55}.menu-card strong{display:block;margin-top:17px;color:#5e422e;font-size:.86rem}.story{display:grid;grid-template-columns:1fr 1fr;gap:58px;align-items:center;background:#efe8de}.story-art{min-height:300px;position:relative;display:grid;place-items:center;overflow:hidden;background:#d8c4ae}.story-art:before{position:absolute;inset:18px;border:1px solid rgb(81 56 43 / 28%);content:""}.story-sun{position:absolute;top:34px;right:42px;width:70px;height:70px;border-radius:50%;background:#d39063}.story-table{position:absolute;right:0;bottom:-30px;left:0;height:42%;background:#77624e;clip-path:polygon(0 55%,100% 8%,100% 100%,0 100%)}.story-cup{position:relative;z-index:1;width:135px;height:105px;display:grid;place-items:center;border-radius:8px 8px 35px 35px;color:#f4eadd;background:#f4eadd;box-shadow:0 12px 20px rgb(50 37 27 / 16%)}.story-cup:before{position:absolute;right:-35px;width:42px;height:50px;border:9px solid #f4eadd;border-left:0;border-radius:0 25px 25px 0;content:""}.story-cup:after{position:absolute;inset:9px 9px auto;height:5px;border-radius:4px;background:#6e4935;content:""}.story-copy>p{max-width:440px;color:#6d6259;font-size:.94rem;line-height:1.8}.story-copy .eyebrow{color:#99704f}.story-link{display:inline-block;margin-top:10px;padding-bottom:5px;border-bottom:1px solid #87664b;color:#563d2c;font-size:.78rem;font-weight:700}.visit{display:grid;grid-template-columns:1fr auto;align-items:center;gap:32px;padding-block:56px;background:#faf7f1}.visit h2{margin:0;font-family:Georgia,serif;font-size:clamp(1.8rem,3.4vw,2.7rem);font-weight:500;letter-spacing:-.04em}.visit p{margin:9px 0 0;color:#766d65;font-size:.88rem}.hours{display:grid;grid-template-columns:auto auto;gap:8px 26px;color:#65594f;font-size:.8rem}.hours strong{color:#3a2a20}.footer{display:flex;justify-content:space-between;gap:20px;padding:22px clamp(22px,7vw,104px);color:#e9ddd2;background:#3e2d23;font-size:.72rem}.footer span:last-child{color:#cbb5a2}@media(max-width:700px){.site-header{height:auto;min-height:68px;padding:14px 20px}.top-nav{gap:14px}.top-nav a:not(.visit-link){display:none}.hero{grid-template-columns:1fr;min-height:unset;padding:56px 26px 30px}.hero h1{font-size:clamp(3.3rem,16vw,5rem)}.hero-art{min-height:260px}.hero-art:before{width:220px}.hero-art:after{width:170px}.cup{width:160px}.hero-stamp{right:5%;bottom:8%}.section{padding:54px 24px}.section-heading{align-items:start;flex-direction:column}.menu-grid{grid-template-columns:1fr}.menu-card{min-height:170px}.menu-card h3{margin-top:18px}.story{grid-template-columns:1fr;gap:30px}.story-art{min-height:250px}.visit{grid-template-columns:1fr}.footer{flex-direction:column;gap:8px}}
  </style>
</head>
<body>
  <header class="site-header"><a class="brand" href="#home"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 10h12v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-6Z" fill="#6a4935"/><path d="M17 11h1a3 3 0 1 1 0 6h-2" stroke="#6a4935" stroke-width="1.7"/><path d="M8 7c-1-1-1-2 0-3m4 3c-1-1-1-2 0-3" stroke="#9a6d4a" stroke-width="1.4" stroke-linecap="round"/></svg></span>Copper & Bloom</a><nav class="top-nav" aria-label="Coffee shop"><a href="#menu">Menu</a><a href="#story">Our story</a><a class="visit-link" href="#visit">Find us</a></nav></header>
  <main id="home"><section class="hero"><div class="hero-copy"><p class="eyebrow">Neighborhood coffee · Since 2018</p><h1>A good cup<br>and a softer pace.</h1><p>Thoughtfully roasted coffee, warm pastries, and a little room to slow down. There’s always a seat waiting at Copper & Bloom.</p><a class="hero-cta" href="#menu">Explore the menu</a></div><div class="hero-art" aria-hidden="true"><span class="steam"></span><span class="steam second"></span><svg class="cup" viewBox="0 0 250 250" fill="none"><ellipse cx="125" cy="215" rx="85" ry="16" fill="#261b16" opacity=".22"/><path d="M47 92h142v73c0 30-24 54-54 54h-34c-30 0-54-24-54-54V92Z" fill="#f5e6d6"/><path d="M189 104h15a31 31 0 0 1 0 62h-20" stroke="#f5e6d6" stroke-width="16"/><path d="M47 96h142" stroke="#ad704e" stroke-width="9"/><path d="M76 118c30 12 56 12 86 0" stroke="#c59b78" stroke-width="4" stroke-linecap="round"/><path d="M101 145c13 8 29 8 42 0" stroke="#c59b78" stroke-width="3" stroke-linecap="round"/></svg><span class="hero-stamp">POURED<br>WITH<br>CARE</span></div></section>
  <section class="section" id="menu"><div class="section-heading"><h2>From our counter</h2><p>A few house favorites, made with good ingredients and no hurry.</p></div><div class="menu-grid"><article class="menu-card"><span class="menu-number">01 · ESPRESSO BAR</span><h3>Honey oat latte</h3><p>Double espresso, steamed oat milk, a touch of local honey.</p><strong>$5.25</strong></article><article class="menu-card"><span class="menu-number">02 · SLOW BREW</span><h3>Bloom pour-over</h3><p>Seasonal single-origin coffee, brewed to bring out the little things.</p><strong>$4.75</strong></article><article class="menu-card"><span class="menu-number">03 · FROM THE OVEN</span><h3>Morning bun</h3><p>Flaky, buttery layers with orange zest and a little cinnamon sugar.</p><strong>$4.00</strong></article></div></section>
  <section class="section story" id="story"><div class="story-art" aria-hidden="true"><span class="story-sun"></span><span class="story-table"></span><span class="story-cup"></span></div><div class="story-copy"><p class="eyebrow">A small place with a big welcome</p><h2>Good things grow when we gather.</h2><p>We started Copper & Bloom with a simple thought: the everyday coffee break deserves a bit of care. Our beans come from thoughtful roasters, our pastries are made nearby, and our favorite part is getting to know the people who walk through the door.</p><a class="story-link" href="#visit">Come say hello&nbsp; ↗</a></div></section>
  <section class="section visit" id="visit"><div><h2>Your neighborhood table is waiting.</h2><p>42 Garden Street · Open every day, 7:00 am–4:00 pm</p></div><div class="hours"><strong>Mon–Fri</strong><span>7:00 am – 4:00 pm</span><strong>Saturday</strong><span>8:00 am – 4:00 pm</span><strong>Sunday</strong><span>8:00 am – 2:00 pm</span></div></section></main>
  <footer class="footer"><span>© 2026 Copper & Bloom Coffee</span><span>Made for slow mornings and good company.</span></footer>
</body>
</html>`;

const preview = document.querySelector<HTMLIFrameElement>(
    "#coffee-template-preview",
);
if (preview) preview.srcdoc = COFFEE_SHOP_TEMPLATE;

const useButton = document.querySelector<HTMLButtonElement>(
    "#use-coffee-template",
);
const status = document.querySelector<HTMLElement>("#template-status");
useButton?.addEventListener("click", () => {
    if (!status) return;
    useButton.disabled = true;
    status.textContent = "Adding the coffee shop page to your workspace…";
    try {
        const storageKey = "web-scratch.editor.v1";
        const saved = localStorage.getItem(storageKey);
        const workspace = saved
            ? (JSON.parse(saved) as {
                  files?: Array<{ id: string; name: string; content: string }>;
                  folders?: string[];
                  activeId?: string | null;
                  settings?: Record<string, unknown>;
              })
            : {};
        if (workspace.files && !Array.isArray(workspace.files))
            throw new Error("The current workspace data is not available.");
        const files = workspace.files ?? [];
        const usedNames = new Set(files.map((file) => file.name.toLowerCase()));
        let name = "coffee-shop.html";
        let suffix = 2;
        while (usedNames.has(name.toLowerCase()))
            name = `coffee-shop-${suffix++}.html`;
        const id = crypto.randomUUID();
        workspace.files = [
            ...files,
            { id, name, content: COFFEE_SHOP_TEMPLATE },
        ];
        workspace.folders = workspace.folders ?? [];
        workspace.activeId = id;
        workspace.settings = workspace.settings ?? {
            fontSize: 14,
            indentSize: 2,
            lineNumbers: true,
            advancedProperties: true,
            advancedUnits: false,
            dragAlignment: true,
            friendlyElementNames: true,
        };
        localStorage.setItem(storageKey, JSON.stringify(workspace));
        window.location.assign("../index.html");
    } catch (error) {
        useButton.disabled = false;
        status.textContent =
            error instanceof DOMException && error.name === "QuotaExceededError"
                ? "There is not enough browser storage for this template. Export a backup or remove unused media, then try again."
                : "The template could not be added. Check that browser storage is available and try again.";
        console.error("Could not add the coffee shop template", error);
    }
});

export {};
