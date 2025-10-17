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
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile --filter @fullstack/api...

FROM deps AS build
COPY . .
RUN pnpm build --filter @fullstack/api...

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/apps/api/dist ./dist
COPY --from=build /app/apps/api/package.json ./package.json
CMD ["node", "dist/index.js"]
