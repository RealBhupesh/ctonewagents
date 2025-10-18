"use client";

import { useEffect, useMemo, useState } from 'react';

/**
 * Returns the id of the section currently in view from the provided list
 */
export default function useActiveSection(sectionIds: string[]) {
  const [active, setActive] = useState<string>(sectionIds[0] ?? '');

  const observer = useMemo(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
    return new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            if (id) setActive(id);
          }
        });
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.1, 0.5, 1] }
    );
  }, []);

  useEffect(() => {
    if (!observer) return;
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    elements.forEach((el) => observer.observe(el));

    return () => {
      elements.forEach((el) => observer.unobserve(el));
      observer.disconnect();
    };
  }, [observer, sectionIds.join(',')]);

  return active;
}
