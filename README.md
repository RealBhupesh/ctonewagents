# Next.js 15 + TypeScript Portfolio

Freshly bootstrapped Next.js App Router project configured with TypeScript, Tailwind CSS, ESLint, Prettier, Husky, and more. Intended as a starting point for a personal portfolio.

## Features

- Next.js 15 (App Router) with React and TypeScript
- Tailwind CSS + PostCSS + Autoprefixer
- Dark/light theme via `next-themes`
- Animations via `framer-motion`
- Built-in support for `next/font` and `next/image`
- ESLint (Next.js Core Web Vitals) + Prettier
- Husky + lint-staged pre-commit hooks
- Editor configuration via `.editorconfig`
- Node version pinned via `.nvmrc`

## Getting Started

1. Install dependencies

   npm install

2. Copy environment variables

   cp .env.example .env.local

3. Start the dev server

   npm run dev

4. Build for production

   npm run build

5. Lint and format

   npm run lint
   npm run format

## Environment Variables

See `.env.example` for all supported variables.

- RESEND_API_KEY: API key for Resend (email delivery). Optional unless you wire email features.
- NEXT_PUBLIC_ENABLE_ANALYTICS: Feature flag to enable/disable client-side analytics.
- NEXT_PUBLIC_VERCEL_ANALYTICS: Flag for Vercel Analytics.

## Project Structure

- app/: App Router routes, layout, and global styles
- components/: Reusable UI components
- public/: Static assets

## Notes

- Dark mode is class-based and managed by `next-themes`.
- Tailwind is configured in `tailwind.config.ts` and PostCSS in `postcss.config.js`.
- Pre-commit hook runs ESLint + Prettier on staged files.
