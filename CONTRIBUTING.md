# Contributing to Zolak Academy (زولك أكاديمي)

Thank you for your interest in contributing to **Zolak Academy**! We are building an open-source, Arabic-first (RTL) applied EdTech and practical lab platform for emerging markets, and we welcome contributions from developers, designers, educators, and localization specialists.

## Code of Conduct

Please be respectful, constructive, and welcoming in all issues, pull requests, and discussions.

---

## Reporting Issues

Before opening a new issue, please search existing issues to avoid duplicates. When reporting a bug or requesting a feature, include:

1. **Clear Title & Summary:** A concise description of the bug or enhancement.
2. **Steps to Reproduce:** Exact steps to trigger the issue, including browser, device, and network conditions (especially for low-bandwidth scenarios).
3. **Expected vs. Actual Behavior:** What you expected to happen and what actually occurred.
4. **Screenshots / Logs:** Visual screenshots (especially for RTL/LTR layout bugs) and relevant console or build output.
5. **Language Direction:** Specify whether the issue occurs in **Arabic (`dir="rtl"`)**, **English (`dir="ltr"`)**, or both.

---

## Submitting Pull Requests

1. **Fork & Branch:** Fork the repository and create a descriptive branch from `main` (e.g., `feat/rtl-lab-stepper` or `fix/offline-cache-sync`).
2. **Install & Run Locally:**
   ```bash
   bun install
   bun run dev
   ```
3. **Code Quality & Tests:**
   - Ensure TypeScript types and ESLint checks pass (`bun run lint` / `eslint`).
   - If modifying Firestore rules, run the Firestore rules test suite (`firestore.rules.test.ts`).
   - Keep bundle sizes lean to preserve low-bandwidth performance.
4. **Commit & Push:** Write clear, concise commit messages describing what changed and why.
5. **Open a Pull Request:**
   - Reference any related issue (e.g., `Closes #12`).
   - Describe your changes and include before/after screenshots for UI updates.
   - Confirm that you tested both **RTL (Arabic)** and **LTR (English)** layouts.

---

## Contributing RTL & Arabic UI Improvements

Because Zolak Academy is **Arabic-first**, RTL quality is a top priority:

- **Use CSS Logical Properties:** Prefer `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, and `text-align: start` instead of hardcoded `left` or `right` properties.
- **Bidirectional Testing:** Always verify components under both `dir="rtl"` (Arabic) and `dir="ltr"` (English) to ensure icons, chevrons, drawers, and timelines mirror properly.
- **Typography & Readability:** Ensure Arabic typography has comfortable line height, proper font fallback, and clean alignment alongside mixed English/code snippets (`dir="ltr"` for inline code blocks).
- **Natural Localization:** Avoid literal machine translations; aim for clear, idiomatic Arabic technical terminology accessible to learners in Sudan and across the MENA region.

---

## License

By contributing to Zolak Academy, you agree that your contributions will be licensed under the **MIT License**.
