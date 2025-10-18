"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Hello, I'm Alex</h1>
        <p className="text-neutral-600 dark:text-neutral-400">A developer building things with Next.js.</p>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-4"
      >
        <Image
          src="https://placehold.co/96x96/png"
          alt="Placeholder avatar"
          width={96}
          height={96}
          className="rounded-full"
        />
        <div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            This project ships with Tailwind CSS, TypeScript, ESLint, Prettier, Husky, and more preconfigured.
          </p>
        </div>
      </motion.div>
    </section>
  );
}
