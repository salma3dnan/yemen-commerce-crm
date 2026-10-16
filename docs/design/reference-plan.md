# Reference research and approval plan

Research date: 2026-10-17. Status: reference visual evidence remains incomplete. The user authorized internal design approval and asked us to proceed using our judgment, so the homepage adapts the verified commerce structure and the requested editorial direction without claiming a faithful visual reconstruction of inaccessible references.

## Primary references — actual access results

| Reference | Observed response | Evidence limit |
| --- | --- | --- |
| https://www.happey-store.com/ | Web fetch returned 500 Internal Server Error. | No homepage layout, typography, interaction or screenshot inspected. |
| https://www.atyafalenaya.com/ | Redirected to /install/welcome; the returned page is an English installation wizard with database setup steps. | Not a commerce interface; cannot infer its intended storefront design. No installer interaction performed. |
| https://www.alyusrsa.com/ | Web fetch returned 502 Bad Gateway. | No editorial composition, spacing or gallery inspected. |

Additional indexed page evidence was available for the catalog structure of the first two references, despite their homepages being inaccessible to direct page inspection:

- Happey Store's indexed `/products` listing (crawled about four months before this research) exposes a utility-link row (about, order tracking and policies), login/register, product search/category entry, cart summary and an Arabic category menu. The product listing has category and price filters, sale-only filtering, sorting, and cards with quick view, wishlist, compare, product name/price, and add-to-cart. This is page-structure evidence from a potentially stale crawled page, not visual inspection. [Happey Store products](https://www.happey-store.com/products)
- Atyaf Alenaya's indexed `/products` page (crawled about 1.4 years before this research) exposes similar utility links, account entry, category navigation with nested care categories, breadcrumb, sort controls and a category/price filter area. Product cards expose quick view, wishlist, compare, price and add-to-cart. Treat this as historical structural evidence. A homepage image search result depicts a product banner, but does not provide reliable desktop/mobile viewport captures or enough evidence to measure layout. [Atyaf Alenaya products](https://www.atyafalenaya.com/products)
- The indexed Happey homepage search result names categories such as supplements, skincare, tea/coffee, body care and hair care. Atyaf's catalog likewise centers on supplements, herbs and personal care. Both appear to be wellness/beauty retailers based on catalog labels; this is a content observation, not a statement about their visual identity.

These are fetch and index results, not a claim that sites are universally unavailable. Reference-site desktop/mobile screenshots remain unavailable. No typography, spacing, image treatment, responsive behavior, or interactive behavior is inferred from page text. The user approved choosing an original direction and proceeding without waiting for reference screenshots. The Riwaq home/living concept intentionally departs from the wellness/beauty catalogs found for Happey and Atyaf.

## Animation references — text inspection only

- https://activetheory.com/ redirected to activetheory.net and returned a JavaScript-required message; motion could not be observed.
- https://tympanus.net/codrops/ exposed article, case study and tutorial listings, including scroll-driven GSAP material. No linked demo was interactively tested.
- https://gsap.com/ exposed scroll, SVG, text and UI interaction tools, plus easing and sequencing descriptions. This establishes available techniques, not measured performance for this project.
- https://threejs.org/ returned the library landing page; no interactive scene was tested.
- https://www.hover.dev/ returned a React/Tailwind animated-component landing page; no component behavior was tested.
- https://kidsuper.world/ returned sparse page text; its visual storytelling and animation could not be evaluated.

These inspections do not substitute for browser-based motion review or desktop/mobile screenshots.

## Section mapping — requested intent, pending visual evidence

| Section | Intended controlling reference from brief | Proposed adaptation for review |
| --- | --- | --- |
| Announcement | Arabic commerce references | Restrained brand note with no unverified shipping promise. Implemented. |
| Header/navigation | Atyaf Alenaya | RTL category navigation, search, account entry, wishlist and cart. Mobile menu and search are independently composed. Implemented. |
| Hero | Happey + Alyusr | Original product/lifestyle image, Arabic headline, one clear shopping CTA; mobile crop composed independently. Implemented. |
| Categories | Atyaf Alenaya | Four image-led home categories with direct product filters. Implemented. |
| Featured products | Happey | Product imagery, title, SAR price, favorite and add-to-cart. No fabricated ratings/reviews. Implemented with synthetic products. |
| Editorial collection | Alyusr | Image-led brand story and restrained motion. Implemented as original editorial layout; no claim of Alyusr visual fidelity. |
| Best sellers / campaign | Commerce references | A clearly labeled synthetic assortment section and image-led coffee campaign; no sales claims or metrics. Implemented. |
| Reviews | Brief | Two editorial sample notes are explicitly labeled fictional demo copy, not customer reviews. |
| Newsletter/footer | Arabic commerce + requested editorial restraint | Validated demo-only email form and concise footer; no email is sent or retained. Implemented. |

For each row, source-specific screenshots and measured reference typography/spacing remain unavailable. The implementation uses an independent, original layout informed by the requested direction and indexed commerce structure.

## Proposed design system (not reference-derived evidence)

Brand candidate «رِواق» / Riwaq; home and daily-living collections. Warm ivory #F7F4EE, ink #252923, deep olive #394638, muted clay #9A5C44, subtle border #DEDCD4. Final text/background contrast must be measured. IBM Plex Sans Arabic candidate with license and actual font files verified before use; English fallback system sans.

Grid proposal: max content width 1440px; 24px desktop and 16px mobile gutters; 4/8px spacing base. Product grid 2 columns mobile, 3 tablet, 4 desktop with image-first cards and minimal borders. Maintain 44px minimum touch targets and visible focus rings. Color alone must not communicate stock/errors.

Motion proposal: short opacity/transform entrances, restrained image hover, cart feedback and reduced-motion alternatives. No scroll hijacking, mandatory 3D, or new animation dependency until a clear need is demonstrated.

## Design approval and implementation record

The visual brief originally asked to stop before implementation until the reference plan was approved. The user subsequently instructed Codex to approve the plan internally, use its own judgment, proceed, and avoid further questions except when essential. The design direction is therefore treated as internally approved for implementation.

Homepage preview captures: [desktop, first viewport](preview-desktop.png), [mobile, first viewport](preview-mobile.png), [desktop, full page](preview-desktop-full.png), and [mobile, full page](preview-mobile-full.png). These are project screenshots, not screenshots of the reference websites.

Implementation uses Unsplash-hosted photos as temporary licensed stock imagery. The official [Unsplash License](https://unsplash.com/license) allows free commercial and non-commercial image use; local self-hosted curated assets can replace these remote URLs during polish. The chosen font is IBM Plex Sans Arabic with system fallbacks; it is fetched from Google Fonts at runtime.
