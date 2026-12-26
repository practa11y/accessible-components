# Contributing to accessible-components

Thank you for helping improve Practa11y's accessible UI components. This project is maintained by [PRACTA11Y LTD](https://practa11y.com).

## Code of conduct

Please read and follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Getting started

1. Fork and clone the repository.
2. Use Node.js 20 or later.
3. Install dependencies and run the checks:

```bash
npm ci
npm run typecheck
npm run build
npm test
npx playwright install --with-deps chromium
npm run test:e2e
```

4. Start the showcase:

```bash
npm run dev
```

## How to contribute

- Open an issue before large changes so the accessibility impact can be discussed.
- Follow the WAI-ARIA APG pattern for the component you change.
- Keep components keyboard operable, with visible focus, sufficient target size, and correct names, roles, and values.
- Update the matching `docs/components/*.md` guide and HTML blueprint when behaviour changes.
- Add or update unit tests and Playwright + axe-core coverage for any behaviour change.
- Do not claim WCAG conformance for a change that has not been tested.

## Pull requests

- Describe the user impact and the WCAG 2.2 success criteria involved.
- Confirm that `npm run typecheck`, `npm run build`, `npm test`, and `npm run test:e2e` pass.
- Keep commits focused and the public API documented in the README when it changes.

## Accessibility expectations

New components and patterns should meet WCAG 2.2 Level AA, including:

- Keyboard access with no traps, except intentional modal focus containment
- Visible, unobscured focus indicators
- Target sizes of at least 24×24 CSS pixels
- Programmatic names, roles, states, and error associations
- Support for `prefers-reduced-motion`

Use the [WCAG 2.2 checklist](https://github.com/practa11y/wcag-2.2-checklist) as a practical review aid.

## Contact

Questions: [info@practa11y.co.uk](mailto:info@practa11y.co.uk)
