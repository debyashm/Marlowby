# Marlowby

Open index.html in Chrome, Safari or another modern browser. Keep the folder together. No package install or build step is needed.

The introduction plays automatically and hands control to you on scroll, touch or keyboard input. Use the lower-left button to pause or resume. Skip to items jumps directly to the launch box. System reduced motion and the saved pause preference disable autoplay.

The site includes seven cities and thirty illustrated products. The account, subscription and contact flows are local demos. They do not create real orders, process payments or send email.

## Source guide

- index.html, page.js and page.css provide the homepage and product interactions.
- journey.js runs the delivery, unboxing and product-to-card animation.
- art.js and js/packing-art.js draw the carton, city, truck and product sprites.
- img/logo-mark.svg is the Marlowby parcel mark.
- css/edition.css applies the shared design to the other eleven pages.
- js/data.js contains the city and product data. js/build-box.js contains the original drone controller.

- js/maker-stories.js connects the 30 maker cards to postcard dialogs. Match each shop window’s data-art to its product name in js/data.js. Links use makers.html#story- followed by the product ID.
- js/compare.js calculates the cost of 12 deliveries. js/subscribe.js reads prices from the plan choices in subscribe.html. The single gift price is separate from the recurring monthly price.
- css/refinements.css contains shared adjustments for keyboard focus, phone layouts, printed cards and forms.
- credits.html lists the design references identified in the supplied files. The fonts directory contains the four bundled license notices.

## Local verification, December 14, 2026

Chrome, Edge, Firefox and Playwright WebKit exercised the main journey with reduced motion, including the product dialog, maker stories, filtering, city guides, search, annual comparison, field errors and a simulated gift reservation. WebKit testing is separate from Safari testing.

Chrome checks included the animated introduction, city board, receipt, drone packing, mobile menu and local contact and nomination forms. In one desktop run the introduction finished in 8.6 seconds and automatic packing took 11.6 seconds. Timing depends on the device.

The HTML files passed html-validate’s recommended checks. CSS Tree parsed the stylesheets. JavaScript syntax was checked separately. Chrome tests checked the 12 pages at widths of 320, 390, 768 and 1024 pixels and checked 455 rendered links for local destinations. Axe-core found no automated violations in the tested page and dialog states. Some text over illustrations and paper backgrounds still needs manual contrast review.

## Return navigation and search

The browser history entry retains the maker filters, active postcard, home product, city preview, chosen plan and live search when following links. These view settings are separate from checkout fields. Search results open individual FAQ answers. Keep the visible FAQ, its FAQPage structured data and the search entries in js/data.js in sync when editing.

Tests covered all nine FAQ targets, returning from maker stories and direct city links. Opening Detroit, Austin or Portland from a link placed keyboard focus on Close. Escape returned it to the matching parcel in Chrome, Edge, Firefox and Playwright WebKit. A separate Chrome desktop profile measured 16.7 ms median frame spacing during the intro and no cumulative layout shift. Nine frames took more than 50 ms in that run.

## Before publishing

- Replace www.marlowby.example in metadata, structured data, robots.txt and sitemap.xml with the final host. The local demo needs no domain.
- Check Safari on an Apple device and review the site with NVDA or VoiceOver. Automated scans alone do not establish accessibility conformance.
- Verify the original sources and permissions for the map, texture, image assets and adapted effects against the team’s records. The supplied project does not include a complete provenance log.
- Keep the fictional-site disclosure, local demo notices and font license files with the site.
