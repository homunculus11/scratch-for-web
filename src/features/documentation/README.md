# Documentation navigation

navigation.ts enhances the static library independently of the editor.
Tools and Contents are separate native disclosures, usable without scripts.
Phones initially collapse both; tablets collapse Tools. Only breakpoint
changes reset outer menus, while nested chapter choices persist on resize.
Pages without an inline contents list get an On this page menu from h2
headings. Existing IDs stay intact. Slash focuses search outside editable
controls; Escape closes a compact menu and focuses its summary.

Table scroll regions are static HTML, including keyboard focus support.
Presentation belongs in src/styles/documentation.css. See pages/README.md
for maintenance and licensing. The tracked HTML is authoritative.
