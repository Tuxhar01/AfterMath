import heroRaw from '@/illustrations/hero.svg?raw';
import salaryRaw from '@/illustrations/salary.svg?raw';
import waterRaw from '@/illustrations/water.svg?raw';
import newsroomRaw from '@/illustrations/newsroom.svg?raw';
import printRaw from '@/illustrations/print.svg?raw';
import gridRaw from '@/illustrations/grid.svg?raw';
import type { LabId } from '@/domain/types';

export const RAW_ILLUSTRATIONS = {
  hero: heroRaw,
  salary: salaryRaw,
  water: waterRaw,
  newsroom: newsroomRaw,
  print: printRaw,
  grid: gridRaw,
} as const;

export function getLabIllustrationRaw(lab: LabId): string {
  switch (lab) {
    case 'salary':
      return salaryRaw;
    case 'water':
      return waterRaw;
    case 'news':
      return newsroomRaw;
    case 'business':
      return printRaw;
    case 'energy':
      return gridRaw;
  }
}

/**
 * Safely namespaces all SVG IDs, url(#...) references, xlink:href/href fragments,
 * and aria-labelledby attributes so multiple inline SVGs can coexist with zero collisions.
 * Also stamps data-am-id="<originalId>" so GSAP can target layers cleanly.
 */
export function prepareSvgMarkup(raw: string, prefix: string): string {
  const ids = new Set<string>();
  const idRegex = /\bid="([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = idRegex.exec(raw)) !== null) {
    if (m[1]) ids.add(m[1]);
  }

  let out = raw;
  // Normalize xlink:href to href for modern React/HTML5 inline SVG compatibility
  out = out.replace(/xlink:href="#([^"]+)"/g, (_all, ref: string) =>
    ids.has(ref) ? `href="#${prefix}-${ref}"` : `href="#${ref}"`
  );
  // Namespace url(#...) references
  out = out.replace(/url\(#([^)]+)\)/g, (_all, ref: string) =>
    ids.has(ref) ? `url(#${prefix}-${ref})` : `url(#${ref})`
  );
  // Namespace aria-labelledby
  out = out.replace(/aria-labelledby="([^"]+)"/g, (_all, ref: string) =>
    ids.has(ref) ? `aria-labelledby="${prefix}-${ref}"` : `aria-labelledby="${ref}"`
  );
  // Namespace id attributes and preserve original semantic name as data-am-id
  out = out.replace(/\bid="([^"]+)"/g, (_all, id: string) =>
    `id="${prefix}-${id}" data-am-id="${id}"`
  );
  // Make SVG cleanly responsive without breaking viewBox or aspect ratio
  out = out.replace(
    /<svg\b/,
    '<svg style="width:100%;height:auto;display:block;overflow:visible;"'
  );
  return out;
}

export function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reducedMotion === 'true'
  );
}
