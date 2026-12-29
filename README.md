# accessible-components

Production-ready, WCAG 2.2 AA/AAA tested accessible UI components and patterns by [Practa11y](https://practa11y.com) (PRACTA11Y LTD).

This library ships:

- Headless React hooks (`useCombobox`, `useDialog`, `useDisclosure`, `useAccordion`, `useMenuButton`, `useTabs`, `useTooltip`, `usePopover`, `useToast`, `useDataTable`, `useSlider`, `useRangeSlider`, `useSwitch`, `useToolbar`, and form helpers)
- Optional styled React components
- Framework-agnostic HTML/CSS blueprints
- A Vite showcase used by Playwright and axe-core

## Installation

```bash
npm install @practa11y/accessible-components
```

Peer dependencies: React 18 or later.

```tsx
import { Combobox, Dialog, Accordion, MenuButton, Tabs, Tooltip, Popover, ToastRegion, Slider, Switch, Toolbar } from "@practa11y/accessible-components";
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
| Tooltip | [docs/components/tooltip.md](./docs/components/tooltip.md) | `useTooltip` |
| Popover | [docs/components/popover.md](./docs/components/popover.md) | `usePopover` |
| Toast / live announcements | [docs/components/toast.md](./docs/components/toast.md) | `useToast`, `useLiveAnnouncer` |
| Sortable data table | [docs/components/data-table.md](./docs/components/data-table.md) | `useDataTable` |
| Form patterns | [docs/components/forms.md](./docs/components/forms.md) | `useFormField`, `useErrorSummary`, `useRadioGroup`, `useCheckboxGroup` |
| Slider | [docs/components/slider.md](./docs/components/slider.md) | `useSlider`, `useRangeSlider` |
| Switch | [docs/components/switch.md](./docs/components/switch.md) | `useSwitch` |
| Toolbar | [docs/components/toolbar.md](./docs/components/toolbar.md) | `useToolbar` |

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
| Tooltip | Hover, focus, Escape; pointer can move onto the tooltip | `role="tooltip"`, `aria-describedby` |
| Popover | Enter, Space, Escape, outside click, focus restoration | `aria-expanded`, `aria-controls`, optional `aria-haspopup="dialog"` |
| Toast | Close button, pause on hover/focus | Pre-mounted `role="status"` and `role="alert"` live regions |
| Data table | Sort buttons, scrollable region | `<table>`, `<caption>`, `aria-sort`, polite sort announcement |
| Forms | Submit focuses the summary; links jump to fields | `label`, `fieldset`/`legend`, `aria-describedby`, `aria-invalid` |
| Slider | Arrows, Page Up/Down, Home, End; track click | `role="slider"`, `aria-valuenow`, `aria-valuetext`, named range thumbs |
| Switch | Space, Enter | `role="switch"`, `aria-checked`, visible label |
| Toolbar | Arrows, Home, End; single tab stop | `role="toolbar"`, roving `tabindex`, `aria-pressed`, radio group |

Shared requirements: visible focus indicators, 44×44 CSS pixel targets, and `prefers-reduced-motion` support.

See the [WCAG 2.2 checklist](https://github.com/practa11y/wcag-2.2-checklist).

## Showcase

Requires Node.js 22 or later.

```bash
npm ci
npm run dev
```

Build the static showcase for Cloudflare Pages (`components.practa11y.com`):

```bash
npm run build:demo
```

Publish the `demo-dist` directory. The showcase is a single static site with no server runtime.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run typecheck` | Strict TypeScript checks |
| `npm run build` | Emit ESM, CJS, types, and CSS |
| `npm run build:demo` | Build the static showcase |
| `npm test` | Vitest, Testing Library, and axe-core unit tests |
| `npm run test:e2e` | Playwright and axe-core tests against the demo |
| `npm run test:all` | Typecheck, library build, showcase build, unit tests, and end-to-end tests |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) and the [Code of Conduct](./CODE_OF_CONDUCT.md).

## License

[MIT](./LICENSE) © 2026 Practa11y / PRACTA11Y LTD

## Contact

- Website: [https://practa11y.com](https://practa11y.com)
- Showcase: [https://components.practa11y.com](https://components.practa11y.com)
- Email: [info@practa11y.co.uk](mailto:info@practa11y.co.uk)
- Checklist: [https://github.com/practa11y/wcag-2.2-checklist](https://github.com/practa11y/wcag-2.2-checklist)
