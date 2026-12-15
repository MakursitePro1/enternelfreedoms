<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep public institutional content in shared page components and route-specific files, so each page has distinct navigation and metadata.
- Use Cloud tables with RLS for admissions, book orders, notices, books, and separate admin roles, so public submissions cannot reveal private records.
- Use server functions to validate public submissions and calculate order totals, so visitors cannot tamper with prices or read others' data.
- Keep the home hero's English heading font in its own theme token and load it from the root head, so Bengali display typography remains unchanged.
- Keep the home teacher carousel sourced from shared published teacher records and use Embla Auto Scroll for continuous motion, so admin edits and the teacher directory stay in sync while the cards never pause between steps.
- Render home and dedicated contact content through one shared contact section, so the same verified location and responsive design appear in both places.
- Keep campus facility records authoritative and show only existing local campus imagery and neutral space labels when no records are published, so the public page never appears empty or invents detailed claims.
- Keep every catalogue book published as an active book record with its own price and cover, so all listed books are fully orderable end-to-end.
- Derive teacher profile URLs from the published name plus an immutable short ID and accept legacy UUID links, so names read naturally while duplicates and old bookmarks remain valid.
- Admin panel lives only at a secret non-'admin' route with no public links and signup disabled, so the admin area is not discoverable.
- Keep admin authentication, data and existing forms in one persistent workspace layout, rendering registered URL-selected pages through an Outlet and shared page context, so deep links and browser history work without duplicating management handlers.
- Calculate overview metrics and charts from authorized live management records, distinguishing completed order values from pending orders, so summaries do not imply unverified revenue.
- Render admin page banners in the persistent workspace with page-specific actions tied to existing navigation and forms, so all management pages remain visually consistent without duplicating handlers.
- Keep fictional admission design-preview records in local component state, separate from live records and server mutations, so preview interactions never affect real applications or overview totals.
- Render individual admission detail URLs through the persistent admin workspace using authorized records and the same mounted admissions state for previews, so all submitted fields remain private and preview changes stay isolated.
- Share order detail and progress presentation between customer tracking and admin management; keep fictional orders in local state outside live metrics and mutations.
- Enforce order transitions, payment verification and approval-before-dispatch in a database trigger; reveal customer order details only after matching both reference and phone.

- Keep admin book editing and cover selection in a dedicated UI module with workspace-owned drafts and authenticated publishing callbacks, so catalogue management remains isolated without duplicating server handlers.
- Keep teacher management in a dedicated editor using the existing content records and authenticated workspace callbacks; synchronize public teacher reads through Realtime, cross-tab invalidation and recovery reads so published identities stay consistent without page reloads.
- Size teacher management columns and profile-card grids against the available workspace width using container queries, so the sidebar cannot squeeze cards or editing controls on intermediate screens.
- Main public page SEO is defined in one shared page list with admin overrides stored as site settings and loaded by the root route, so admin edits reach every page head without code changes.
- Marketing/verification integrations (GA4, GTM, Meta Pixel, Pinterest, Search Console, Bing) are catalogued in src/lib/integrations.ts, stored as integ.* site settings, loaded by the root loader, and injected into every public page head via pageSeo; leaf heads must merge (not replace) pageSeo's scripts array.
- Keep public-safe payment gateway controls in payment_gateways, private attempts in payment_attempts and merchant secrets in environment storage; share checkout controls across cart and book detail and independently verify provider amounts before idempotent payment updates, so payment automation cannot approve dispatch or expose credentials.
- Keep the shared admin header search indexed only from workspace-authorized records and the admin page registry, so instant search never adds public access to private content or duplicates data fetching.
- Localize JSX text via the shared runtime and separate stable language context; preserve form values and private records. Local catalogues switch instantly; external fallback accepts only verified published content. Third-party charts use the selected locale directly.
- Share media URL validation between admin editors and server mutations, accepting bundled root-relative paths and HTTP(S) only; reject failed management reads and missing mutation targets instead of reporting empty data or success.
- Invalidate public content, settings and route data after authorized admin saves, so mounted public views do not retain stale records.
- Validate the notice-agreement admission form through a shared schema; retain father contact in existing guardian fields and mother contact plus consent in private notes, so existing admin records and permissions remain compatible.
- Keep admission selection and form state in one mounted component and render the notice verbatim; use tab-scoped language storage so choices never synchronize to other visitors or tabs.
- Share admission choices between the form, validation and admin filters; parse existing private parent notes for distinct detail fields so legacy records stay readable.
- Keep the two admission-detail texts (Bengali and English) as admin-editable site settings with the bundled texts as fallback, saved through their own size-limited admin change, so long notice text never loosens the general settings limit.
