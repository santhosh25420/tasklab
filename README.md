# TaskLab

The Angular frontend includes the organisation creation and viewing flow. The
local preview starts with two sample organisations. Organisations you create are
saved in your browser. The preview uses sample membership roles and projects
until the Spring Boot integration is available. The local UI/UX plan lives at
`docs/UI-UX-PLAN.md`.

## Prerequisites

- Node.js 22.22.3 or newer
- pnpm 11.25.0 (the version recorded in `package.json`)

Install dependencies from this directory with `pnpm install`.

## Development server

From this directory, run:

```bash
pnpm start
```

Open `http://localhost:4200/` for the TaskForge overview. Select **Explore
organisations** to try the organisation preview. The application reloads
whenever you edit a source file.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To create a production build, run:

```bash
pnpm build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

The production image has an HTTP smoke test for the app shell, deep links, and
built assets.

## CI and homelab deployment

GitHub Actions builds and smoke-tests the Nginx image, publishes it to GitHub
Container Registry, and deploys the verified digest through the TaskLab runner.
The local CI/CD and runner setup guide lives at `docs/CI-CD.md`.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
