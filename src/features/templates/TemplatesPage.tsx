import { useState } from "react";
import { Navbar } from "../../app/Navbar";
import { COFFEE_SHOP_TEMPLATE, addCoffeeTemplate } from "./templates";

export function TemplatesPage() {
    const [adding, setAdding] = useState(false);
    const [status, setStatus] = useState("");
    function useTemplate() {
        setAdding(true);
        setStatus("Adding the coffee shop page to your workspace…");
        try {
            addCoffeeTemplate();
            window.location.assign("../index.html");
        } catch (error) {
            setAdding(false);
            setStatus(
                error instanceof DOMException &&
                    error.name === "QuotaExceededError"
                    ? "There is not enough browser storage for this template. Export a backup or remove unused media, then try again."
                    : "The template could not be added. Check that browser storage is available and try again.",
            );
            console.error("Could not add the coffee shop template", error);
        }
    }
    return (
        <>
            <a className="skip-link" href="#main">
                Skip to templates
            </a>
            <Navbar page="templates">
                <a className="templates-back-link" href="../index.html">
                    Open workspace
                </a>
            </Navbar>
            <main id="main" className="templates-main">
                <section
                    className="templates-intro"
                    aria-labelledby="templates-heading"
                >
                    <p className="templates-eyebrow">
                        A starting point for your next idea
                    </p>
                    <h1 id="templates-heading">Templates</h1>
                    <p>
                        Pick a ready-made page, then make it yours in the
                        visual editor. Here is one carefully put-together
                        starter to begin with.
                    </p>
                </section>
                <article
                    className="template-card"
                    aria-labelledby="coffee-title"
                >
                    <div className="template-card-heading">
                        <div>
                            <p className="template-kicker">
                                01 · Café and hospitality
                            </p>
                            <h2 id="coffee-title">
                                Copper &amp; Bloom Coffee
                            </h2>
                            <p className="template-description">
                                A welcoming neighborhood café page with a clear
                                menu, opening hours, and room for your own
                                story.
                            </p>
                        </div>
                        <button
                            id="use-coffee-template"
                            onClick={useTemplate}
                            disabled={adding}
                            className="template-use-button"
                            type="button"
                        >
                            Use this template
                        </button>
                    </div>
                    <div className="template-preview-wrap">
                        <div className="template-preview-topline">
                            <span>LIVE PREVIEW</span>
                            <span>
                                Responsive · single page · easy to edit
                            </span>
                        </div>
                        <iframe
                            id="coffee-template-preview"
                            srcDoc={COFFEE_SHOP_TEMPLATE}
                            className="template-preview"
                            title="Preview of the Copper &amp; Bloom coffee shop template"
                            loading="lazy"
                            sandbox="allow-same-origin"
                        />
                    </div>
                    <p
                        id="template-status"
                        className="template-status"
                        role="status"
                        aria-live="polite"
                    >
                        {status}
                    </p>
                </article>
                <p className="templates-note">
                    The preview uses only built-in HTML, CSS, and vector
                    shapes, so it is ready to customize without downloading
                    image assets.
                </p>
            </main>
        </>
    );
}
