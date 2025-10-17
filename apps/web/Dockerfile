# syntax=docker/dockerfile:1.7-labs

FROM node:20-alpine AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY pnpm-workspace.yaml package.json tsconfig.base.json tsconfig.json ./
COPY pnpm-lock.yaml pnpm-lock.yaml
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter @fullstack/web...

FROM deps AS build
COPY . .
RUN pnpm build --filter @fullstack/web...

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/apps/web/dist ./dist
COPY --from=build /app/apps/web/package.json ./package.json
CMD ["node", "dist/index.js"]
