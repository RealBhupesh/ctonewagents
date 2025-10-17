# Fullstack Monorepo

This repository houses the full-stack application as a pnpm-powered monorepo. It brings the backend API, frontend web client, and shared utilities together with a unified tooling stack and developer experience.

## Repository layout

```
.
├── apps
│   ├── api        # Backend service entrypoint (Node.js / TypeScript)
│   └── web        # Frontend application scaffold (TypeScript)
├── packages
│   └── shared     # Reusable types, configuration helpers, and cross-cutting utilities
├── docker-compose.yml
├── pnpm-workspace.yaml
└── README.md
```

## Tooling and conventions

- **Package management:** [pnpm](https://pnpm.io/) workspaces
- **Language:** TypeScript with project references enabling incremental builds
- **Linting & formatting:** ESLint + Prettier with opinionated defaults
- **Pre-commit automation:** Husky + lint-staged to enforce linting/formatting
- **Commit message validation:** Conventional commits enforced via Commitlint
- **CI skeleton:** GitHub Actions workflow running linting and placeholder tests
- **Editor support:** VS Code workspace settings for consistent formatting and TypeScript SDK resolution

## Environment management

Environment variables are centrally defined through `@fullstack/shared/env`, which loads `.env` files using `dotenv` and validates them with a shared schema. Each application has an accompanying `.env.example` file documenting the expected variables.

1. Copy the relevant example file and update values as needed:
   ```bash
   cp .env.example .env
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```
2. Adjust any secrets or connection strings for your local environment.
3. The shared loader ensures both the API and Web apps receive the same typed configuration surface.

## Local development

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Useful scripts**

   ```bash
   pnpm build       # Build all packages and applications using project references
   pnpm lint        # Run ESLint across all TypeScript sources
   pnpm test        # Execute application/package level tests (placeholder)
   pnpm format      # Apply Prettier formatting
   pnpm typecheck   # Run TypeScript project references build without emitting JS
   ```

3. **Start Docker services**
   ```bash
   docker compose up -d
   ```
   This boots Postgres and the configured vector store (Qdrant) for local development. Connection details are exposed through environment variables defined in the example files.

## Docker images

Each application ships with a baseline Dockerfile tailored for production builds. The Docker Compose file mounts the monorepo and installs dependencies using pnpm, enabling local development against containers.

## Continuous integration

The GitHub Actions workflow at `.github/workflows/ci.yml` executes linting and placeholder test commands on every push and pull request. Extend these jobs with application-specific tasks as functionality grows.

## Additional notes

- Keep shared logic inside `packages/shared` to avoid cross-application duplication.
- When introducing new packages or apps, add their paths to `pnpm-workspace.yaml` and update TypeScript project references as needed.
- Husky hooks run automatically after dependency installation. If hooks are missing, rerun `pnpm prepare`.
