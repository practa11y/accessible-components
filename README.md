# accessible-components

Production-ready, WCAG 2.2 AA/AAA tested accessible UI components and patterns by [Practa11y](https://practa11y.com) (PRACTA11Y LTD).

This library ships:

- Headless React hooks (`useCombobox`, `useDialog`, `useDisclosure`, `useAccordion`, `useMenuButton`, `useTabs`)
- Optional styled React components
- Framework-agnostic HTML/CSS blueprints
- A Vite showcase used by Playwright and axe-core

## Installation

```bash
npm install @practa11y/accessible-components
```

Peer dependencies: React 18 or later.

```tsx
import { Combobox, Dialog, Accordion, MenuButton, Tabs } from "@practa11y/accessible-components";
import "@practa11y/accessible-components/styles.css";
```

## Component guides

Each guide has the same four sections: anatomy and ARIA blueprint, React implementation, tests, and integration.

| Pattern | Guide | Headless hook |
| --- | --- | --- |
| Combobox / Autocomplete | [docs/components/combobox.md](./docs/components/combobox.md) | `useCombobox` |
| Modal dialog | [docs/components/dialog.md](./docs/components/dialog.md) | `useDialog` |
| Disclosure / Accordion | [docs/components/accordion.md](./docs/components/accordion.md) | `useDisclosure`, `useAccordion` |
| Menu button | [docs/components/menu-button.md](./docs/components/menu-button.md) | `useMenuButton` |
| Tabs | [docs/components/tabs.md](./docs/components/tabs.md) | `useTabs` |

HTML blueprints live in [`blueprints/`](./blueprints/).

## WCAG 2.2 coverage

Automated checks use axe-core WCAG 2.2 A, AA, and AAA tags. Keyboard behaviour is covered with Vitest, Testing Library, and Playwright.

| Component | Keyboard and focus | Names, roles, and states |
| --- | --- | --- |
| Combobox | Arrow keys, Home, End, Enter, Escape; focus stays on the input | `role="combobox"`, `listbox`, `option`, `aria-activedescendant`, result-count status |
| Dialog | Focus trap, Escape, focus restoration | `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, `inert` background |
| Disclosure / Accordion | Enter, Space, arrows, Home, End | Heading + button, `aria-expanded`, `aria-controls` |
| Menu button | Arrows, Home, End, typeahead, Escape | `aria-haspopup="menu"`, `role="menu"`, `role="menuitem"`, roving `tabindex` |
| Tabs | Arrows, Home, End; Enter/Space in manual mode | `tablist` / `tab` / `tabpanel`, `aria-selected`, `aria-controls`, `aria-labelledby` |

Shared requirements: visible focus indicators, 44×44 CSS pixel targets, and `prefers-reduced-motion` support.

See the [WCAG 2.2 checklist](https://github.com/practa11y/wcag-2.2-checklist).

## Showcase

Requires Node.js 22 or later.

```bash
npm ci
npm run dev
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run typecheck` | Strict TypeScript checks |
| `npm run build` | Emit ESM, CJS, types, and CSS |
| `npm test` | Vitest, Testing Library, and axe-core unit tests |
| `npm run test:e2e` | Playwright and axe-core tests against the demo |
| `npm run test:all` | Typecheck, build, unit tests, and end-to-end tests |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) and the [Code of Conduct](./CODE_OF_CONDUCT.md).

## License

[MIT](./LICENSE) © 2026 Practa11y / PRACTA11Y LTD

## Contact

- Website: [https://practa11y.com](https://practa11y.com)
- Email: [info@practa11y.co.uk](mailto:info@practa11y.co.uk)
- Checklist: [https://github.com/practa11y/wcag-2.2-checklist](https://github.com/practa11y/wcag-2.2-checklist)
