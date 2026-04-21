# Rubric — Global Search Command Palette

**Problem / Task Name:**

Global Search Command Palette for Atomic CRM — a `Ctrl/Cmd + K` modal that searches across contacts, companies, and deals and navigates to a record's detail view on activation.

**Problem Statement Reference:**

[./PROBLEM_STATEMENT.md](./PROBLEM_STATEMENT.md)

---

## 2. Global Scoring Scale (For All Criteria)

Unless otherwise specified in a criterion, use this scale:

- **1–2: Very Poor** — Fundamentally misunderstands the requirement, is broken in obvious ways, or damages unrelated parts of the app.
- **3–4: Weak** — Major gaps; partial attempt that misses important parts of the requirement or is observably buggy under normal use.
- **5–6: Adequate** — Reasonable attempt; captures the main happy path but has noticeable omissions, rough edges, or accessibility/behavioral gaps.
- **7–8: Good** — Solid implementation; the feature works end-to-end with only minor issues, and the code is reasonably maintainable and aligned with intent.
- **9–10: Excellent** — Thorough, robust, idiomatic, and well-aligned with the spec; edge cases handled; little to critique.

This scale is referenced by each criterion's "Guidance for scoring."

---

## 3. Criteria Overview

- **Criterion 1** – Invocation, Dismissal, and Navigation Effects
- **Criterion 2** – Query Behavior, Debouncing, and Stale-Response Protection
- **Criterion 3** – Result Structure, Grouping, and Limits
- **Criterion 4** – Keyboard Navigation, Highlight, and Activation
- **Criterion 5** – Visible States (Idle / Loading / Populated / Empty / Error)
- **Criterion 6** – Accessibility and Semantic Structure
- **Criterion 7** – Visual Fidelity, Theming, and Responsiveness
- **Criterion 8** – Framework Idioms, Architecture, and Scope Discipline

---

## 4. Detailed Criteria Definitions

### Criterion 1 — Invocation, Dismissal, and Navigation Effects

**What this criterion evaluates:**

Whether the palette can be opened and closed via all the channels specified in 2.1 and 3.4, and whether opening, closing, and activating a result produce the correct externally observable side effects (URL, scroll, focus).

**Justification for this criterion:**

Invocation and dismissal define the palette's entire surface area. If the shortcut does not work cross-platform, if the browser's default for `Cmd + K` leaks through, or if activation fails to navigate, the feature is effectively broken regardless of how polished the interior looks. These behaviors are also the ones users encounter first, so they disproportionately shape perceived quality.

**Guidance for scoring:**

- **10 — Excellent:** All invocation and dismissal paths (shortcut on both OSes, nav trigger, Escape, backdrop, close button, result activation) work reliably. The keyboard shortcut is captured at a layer high enough to work regardless of focus and suppresses the browser default. The nav trigger appears on every authenticated page, not just one. Navigation on activation targets the exact routes in 2.3, and cancel-paths leave URL/scroll intact.
- **8–9 — Good:** All primary paths work. Minor issue — e.g., shortcut works but only suppresses browser default in some contexts, or the close button is a little awkward, or the nav trigger label/hint is slightly off spec — nothing that breaks the core interaction.
- **6–7 — Adequate:** The main path (open via shortcut, close via Escape, activate a result) works, but one or more secondary paths are missing or broken — e.g., backdrop click doesn't close, the nav trigger is missing from some pages, or activation sometimes leaves the modal open.
- **3–5 — Weak:** One of the core invocation paths is broken: the shortcut does not work cross-platform, or does not suppress the browser default, or the palette cannot be dismissed by some specified means, or activation navigates to the wrong route.
- **1–2 — Very Poor:** The palette cannot be reliably opened or closed; navigation on activation is broken or points to wrong routes; the shortcut hijacks or conflicts with unrelated UI.

---

### Criterion 2 — Query Behavior, Debouncing, and Stale-Response Protection

**What this criterion evaluates:**

Whether the query-to-results pipeline meets the 2.2 requirements:

- Queries of fewer than 2 characters perform no search and show no results.
- Matching is case-insensitive substring against the specified fields per resource.
- The palette does not issue a separate network request for each keystroke; results settle ~300 ms after the user stops typing.
- Stale responses cannot overwrite fresh ones.

**Justification for this criterion:**

This is the single most error-prone part of the spec and the one a casual implementation is most likely to get wrong. A palette without debouncing floods the API and flickers visibly on every keystroke. A palette without stale-response protection occasionally shows wrong results for the current query — a subtle, hard-to-reproduce bug that is deeply confusing for users.

**Guidance for scoring:**

- **10 — Excellent:** Query input is debounced so that continuous typing produces at most one effective search after the user pauses; results visibly settle around 300 ms after the last keystroke. Stale-response protection is demonstrably correct — e.g., via an abort mechanism, a request-token/sequence check, or a query-keyed cache — so that out-of-order responses never overwrite fresh ones. The 2-character threshold is enforced and transitions cleanly between states as the query grows or shrinks.
- **8–9 — Good:** Debouncing and stale-response protection are both present and correct under ordinary conditions. A minor issue exists — e.g., debounce interval is slightly off, or stale-response protection relies on a convention that happens to work but is not explicit (e.g., depends solely on React Query's key-based caching without explicit cancellation).
- **6–7 — Adequate:** Debouncing exists but stale-response protection is partial or implicit, or vice versa. The happy path looks fine, but one can construct a realistic sequence of fast edits where stale results briefly leak through, or an instrumented test shows one request per keystroke.
- **3–5 — Weak:** Either debouncing or stale-response protection is clearly missing. The palette fires a request per keystroke, or stale responses can visibly overwrite fresh ones on normal typing. The 2-character threshold may also be missing or off-by-one.
- **1–2 — Very Poor:** The pipeline is fundamentally broken: matching uses the wrong fields or is case-sensitive, requests are unbounded, results constantly flicker or show wrong data, and the 2-character guard is absent.

---

### Criterion 3 — Result Structure, Grouping, and Limits

**What this criterion evaluates:**

Whether results are rendered per 2.2 and 3.1:

- Results are grouped by resource and rendered in the fixed order **Contacts → Companies → Deals**.
- Each resource contributes at most 5 results (so at most 15 total).
- Empty groups are omitted, no dangling headings.
- Each option shows a primary label appropriate for the resource, a secondary label (where applicable) with contextual info (e.g., contact job title/company, deal stage), and a resource-type indicator so a sighted user can distinguish contacts, companies, and deals at a glance.

**Justification for this criterion:**

Grouping is not just cosmetic. Users scan palette results extremely fast, and the fixed resource order plus type indicators are what let them find the right record without reading every row. The 5-per-resource cap is a guardrail that keeps the palette scannable.

**Guidance for scoring:**

- **10 — Excellent:** Results render in the exact fixed order, grouped under the exact headings `Contacts`, `Companies`, `Deals`. Each group caps at 5. Empty groups are suppressed. Every row has a primary label, an appropriate secondary label where the resource supports it (e.g., contact job title + company, deal company/stage), and a resource-type indicator that is visibly distinct for each resource.
- **8–9 — Good:** Grouping, ordering, caps, and empty-group suppression are correct. Secondary labels and indicators exist but one resource's secondary label is missing or slightly generic.
- **6–7 — Adequate:** Grouping and ordering are correct and caps are enforced, but either empty groups are not fully suppressed, or the resource-type indicator is missing/too subtle, or rows lack secondary labels across the board.
- **3–5 — Weak:** Results are shown flat rather than grouped, or groups are in the wrong order, or the 5-per-resource cap is missing or applied only globally (e.g., "15 total results" with no per-group cap). Rows may lack any way to distinguish resources at a glance.
- **1–2 — Very Poor:** Results are ungrouped, unordered, uncapped, or show only one resource type; there is no visible way to tell contacts, companies, and deals apart.

---

### Criterion 4 — Keyboard Navigation, Highlight, and Activation

**What this criterion evaluates:**

Whether interaction with the result list matches 2.3 and 3.4:

- On each render, the first result is highlighted; the highlight resets to the new first result when the query changes.
- `ArrowDown` / `ArrowUp` move the highlight and do not wrap or misbehave at boundaries in surprising ways.
- `Enter` activates the highlighted result; clicking a result also activates it.
- Hovering a result with the pointer updates the highlight but does not activate.
- Activation closes the palette and navigates.

**Justification for this criterion:**

A command palette is first and foremost a keyboard tool. If the highlight is stuck, does not reset on query change, or if `Enter` activates the wrong row because hover and keyboard highlights desynchronize, the palette is unusable for its primary audience, power users. Hover-to-highlight (not hover-to-activate) is a subtle but important pattern that distinguishes a real palette from a generic autocomplete.

**Guidance for scoring:**

- **10 — Excellent:** All behaviors work precisely as specified. The highlight resets cleanly to the first row whenever the result list changes. Arrow keys move the highlight, `Enter` activates it, hover updates but does not activate, and clicking activates. The keyboard- and pointer-driven highlight state is a single source of truth — there is no case where keyboard highlight says one row and hover shows a different one.
- **8–9 — Good:** All behaviors work. A minor imperfection — e.g., highlight reset has a one-frame lag when results change, or arrow navigation at list boundaries is slightly unpolished — but nothing that disrupts ordinary use.
- **6–7 — Adequate:** Keyboard navigation and activation work, but one detail is off, e.g., the highlight does not reset when the query changes (stays stuck on an old index), or hover activates instead of only highlighting, or `Enter` sometimes triggers a form submit on the page behind the palette.
- **3–5 — Weak:** Arrow keys don't move the highlight, or `Enter` doesn't activate, or the first result isn't highlighted by default. Hover and keyboard states fight each other. The palette is operable but clearly not a keyboard-first surface.
- **1–2 — Very Poor:** No working keyboard interaction; the palette is effectively click-only, or keypresses produce incorrect or destructive actions.

---

### Criterion 5 — Visible States (Idle / Loading / Populated / Empty / Error)

**What this criterion evaluates:**

Whether the palette visibly distinguishes all five states in 2.4:

- **Idle** (query < 2 chars): clearly shows that the user should type more, with no results or error shown.
- **Loading** (query ≥ 2 and a request is in flight): shows an unambiguous loading indication.
- **Populated** (≥1 result): shows the results.
- **Empty** (query ≥ 2, all requests resolved, zero results): shows an unambiguous empty-state message.
- **Error** (any underlying request failed): shows an error indication; results from successful requests remain visible.

Also: transitions between queries may keep previous results visible to avoid flashing, but only if stale-response protection (Criterion 2) is preserved.

**Justification for this criterion:**

Missing states are the most common way a palette feels "half-built." A palette that shows an empty results area indistinguishably for "you haven't typed yet," "searching," and "no matches" is actively misleading. The error state is particularly important because partial-failure is a real scenario with three parallel resources: one failing must not make the other two disappear.

**Guidance for scoring:**

- **10 — Excellent:** All five states are visually distinct and correctly triggered. Loading is visible but does not cause a blank flash between queries. Empty is clearly worded. Error is handled per-resource: if contacts fail but companies and deals succeed, the user sees company/deal results plus a clear error indicator, not a global error that hides everything.
- **8–9 — Good:** All five states exist and are distinguishable. One state's copy or styling is less clear than the others (e.g., empty and idle look similar at a glance but are reachable only in their correct contexts).
- **6–7 — Adequate:** Idle, loading, populated, and empty are distinct; error is handled but coarsely (e.g., a single "Something went wrong" that hides successful results). Or: all five exist but loading flashes noticeably between queries.
- **3–5 — Weak:** One or two states are missing — e.g., no loading indicator, or empty and idle collapse into the same blank area. Errors are swallowed and the palette just appears to return no results on failure.
- **1–2 — Very Poor:** The palette essentially has two states (empty and populated); loading and error are not represented; idle is indistinguishable from empty.

---

### Criterion 6 — Accessibility and Semantic Structure

**What this criterion evaluates:**

Whether the palette meets the accessibility contract in 2.5 and 3.1:

- The palette is a modal dialog with accessible name `"Global search"`.
- On open, focus moves to the query input; focus is trapped within the dialog while open.
- The query input is a textbox with accessible name `"Search"`.
- There is a close control with accessible name `"Close"`.
- Results are rendered as a listbox whose children are options; group headings are exposed with the exact accessible text `"Contacts"`, `"Companies"`, `"Deals"`.
- The currently highlighted option is communicated via ARIA state (e.g., `aria-activedescendant` or `aria-selected`) so a screen reader announces which row is active as the highlight moves.
- Every behavior works with keyboard alone.

**Justification for this criterion:**

The spec calls out accessibility explicitly, and getting it right is not boilerplate — a command palette that uses divs-with-onclick and manages highlight only visually leaves screen-reader and keyboard-only users unable to use it. Listbox + option semantics with a managed active descendant is the canonical pattern; getting it right is a meaningful quality signal.

**Guidance for scoring:**

- **10 — Excellent:** Dialog, textbox, listbox, options, and close button all expose the exact accessible names required. Focus moves to the input on open and is trapped. ARIA active-descendant (or equivalent) is wired so screen-reader announcements track the highlight. Group headings are exposed with the exact required labels. Everything works keyboard-only.
- **8–9 — Good:** All required roles and names are in place; focus management works. A small issue — e.g., focus trap is slightly leaky (Tab can reach something behind the backdrop), or active-descendant works but wording of one accessible name is paraphrased rather than exact.
- **6–7 — Adequate:** Dialog role and input focus on open are correct, listbox/option semantics are present but the active-descendant wiring is missing so SR users hear the option names only on focus, not as the highlight moves. Or, close button exists but lacks an accessible name.
- **3–5 — Weak:** The palette is not implemented as a modal dialog (e.g., it's a plain div), or focus does not move to the input on open, or results are rendered as generic clickable divs rather than listbox/option. Keyboard operability is partial.
- **1–2 — Very Poor:** No dialog semantics, no listbox, no focus management, no accessible names. Effectively inaccessible to SR users and partially inaccessible to keyboard-only users.

---

### Criterion 7 — Visual Fidelity, Theming, and Responsiveness

**What this criterion evaluates:**

Whether the rendered palette meets the visual spec in 3.5:

- Dialog is horizontally centered in the upper third of the viewport, max width ~640 px, with adequate vertical margin.
- A semi-transparent backdrop dims the underlying page.
- The dialog has clearly elevated appearance (shadow, border, or both).
- The query input spans the dialog's full width with a divider separating it from results.
- Each result row is ~40–48 px tall with a leading resource indicator, primary label, secondary label (de-emphasized), and an optional trailing cue (e.g., return-key glyph) on the highlighted row.
- Group headings are visibly de-emphasized relative to result rows.
- The highlighted row has a distinctly different background; exactly one row is highlighted at a time.
- Light and dark themes both render correctly using the app's existing theme variables.
- At viewport widths below ~640 px, the dialog expands to nearly full width with small lateral margins; all behavior remains unchanged.

**Justification for this criterion:**

This is the palette's main visual surface and the spec provides explicit (though tolerant) guidelines. Atomic CRM has a defined theme system (Tailwind v4 + shadcn tokens); a palette that hardcodes colors, ignores dark mode, or falls apart on narrow viewports will look clearly off-brand even if functionally complete.

**Guidance for scoring:**

- **10 — Excellent:** Layout matches all specified dimensions and positioning within normal tolerance. Backdrop, elevation, divider, row height, label hierarchy, and highlight contrast all read clearly. Light and dark themes both look polished and use existing theme variables (no hardcoded palette). The responsive layout works cleanly down to ~375 px with no overflow, clipped rows, or broken positioning.
- **8–9 — Good:** Visuals are clearly aligned with the spec. One or two small issues — e.g., dark mode has a slightly-off background, or row height is a bit cramped, or the trailing-cue on the highlighted row is omitted — but nothing that looks broken.
- **6–7 — Adequate:** The palette looks recognizable and usable, but multiple small polish issues are present: inconsistent spacing, weak highlight contrast, group headings not distinguished enough from rows, or dark mode is workable but clearly under-tested.
- **3–5 — Weak:** Layout or theming is noticeably off — e.g., dialog positioned in the wrong part of the viewport, no backdrop, no divider, result rows of highly variable height, or dark mode is broken (white backgrounds inside a dark theme). Narrow viewport layout breaks or overflows.
- **1–2 — Very Poor:** The palette has essentially no visual treatment: unstyled, no backdrop, no grouping visual hierarchy, no theme awareness; unusable on narrow viewports.

---

### Criterion 8 — Framework Idioms, Architecture, and Scope Discipline

**What this criterion evaluates:**

Whether the implementation fits into Atomic CRM's existing stack and conventions per AGENTS.md:

- Data is fetched through the application's existing data-access layer (the ra-core / shadcn-admin-kit `dataProvider`), not by direct `fetch` calls against Supabase REST or hardcoded URLs. The palette is "self-contained and takes no props" (3.3) — it reads data through the existing provider.
- React idioms are used appropriately: hooks for state and side effects, cleanup for keyboard listeners and aborts, no re-implementation of facilities already provided by React Router, React Query, or shadcn/ui.
- Existing components (e.g., shadcn `Dialog`, `Command`, or equivalent primitives already under `src/components/ui/`) are reused where they fit rather than reinventing a dialog/listbox from scratch.
- The palette is mounted once in the authenticated shell (layout), not duplicated per page.
- Changes are scoped to what the task requires; unrelated files are not modified, and existing top-navigation structure is extended (not rewritten) to host the trigger button.

**Justification for this criterion:**

Atomic CRM is intentionally small (~15k LOC) and has clear boundaries: `src/components/admin` and `src/components/ui` are meant to be customized, the data layer is `dataProvider` based, and the top nav lives in `src/components/atomic-crm/layout/`. A solution that bypasses the data provider, duplicates a dialog primitive, or sprawls into unrelated resources makes the feature harder to review and maintain. Scope discipline also matters because this task is additive: the palette must not change how any existing page behaves.

**Guidance for scoring:**

- **10 — Excellent:** Data access goes through the existing `dataProvider` (e.g., `getList` with per-resource filters), with three parallel queries composed cleanly. Existing shadcn/ui primitives (Dialog, Command, or equivalent) are reused where available. The palette is mounted once in the layout; the trigger lives in the existing top-nav component and is added with minimal changes. Keyboard/abort side-effects are cleaned up properly. No unrelated files are modified.
- **8–9 — Good:** Data access uses the `dataProvider`; reuse of existing primitives is mostly appropriate. A minor wart — e.g., one small custom component that duplicates an existing primitive, or a slightly awkward place chosen for the trigger, or a missing effect cleanup on unmount.
- **6–7 — Adequate:** The palette works and is roughly in the right place, but bypasses one architectural norm — e.g., calls Supabase directly instead of through the `dataProvider`, or creates a parallel "search client" alongside the existing data layer, or introduces a new dialog wrapper instead of using the shadcn one already in the repo.
- **3–5 — Weak:** Multiple architectural violations: direct HTTP calls, hardcoded URLs or Supabase keys, a monolithic single-file component mixing dialog + listbox + data fetching + keyboard handling, the trigger wired into each page individually rather than in the shell, or unrelated files/components modified without cause.
- **1–2 — Very Poor:** The implementation fights the framework: duplicates or replaces the data provider, introduces a new routing mechanism to navigate, touches unrelated resources, or leaves the codebase in a state where the palette cannot be removed without ripping out unrelated changes.

---

## 5. Rubric Summary

**Number of criteria:** 8

**Maximum rubric score:** 8 criteria × 10 points = **80**

**Intended use:**

This rubric is applied alongside a functional/behavioral test pass (automated or manual walkthrough of the 3.6 acceptance checklist) to evaluate submissions. The acceptance checklist verifies *whether* each requirement is met; this rubric calibrates *how well* it is met, with particular weight on the parts of the spec that are easy to get approximately right and hard to get precisely right, debouncing with stale-response protection (Criterion 2), state differentiation (Criterion 5), and accessibility semantics (Criterion 6).
