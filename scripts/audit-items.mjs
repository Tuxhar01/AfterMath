import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Automated independent audit of assessment banks (no learner data).
 * Checks schema-level integrity directly on source text and counts items per lab/form.
 */
const files = [
  { name: 'salaryContent.ts', path: 'src/content/salaryContent.ts' },
  { name: 'additionalLabsContent.ts', path: 'src/content/additionalLabsContent.ts' },
  { name: 'additionalItems.ts', path: 'src/content/additionalItems.ts' },
  { name: 'probeBank.ts', path: 'src/content/probeBank.ts' },
];

let totalIds = 0;
const seenIds = new Set();
const duplicates = [];

for (const f of files) {
  const src = readFileSync(resolve(process.cwd(), f.path), 'utf8');
  const matches = [...src.matchAll(/asItemId\('([^']+)'\)/g)];
  console.log(`${f.name}: ${matches.length} authored items`);
  for (const m of matches) {
    totalIds++;
    const id = m[1];
    if (seenIds.has(id)) duplicates.push(id);
    seenIds.add(id);
  }
}

console.log(`Total authored assessment items: ${totalIds}`);
console.log(`Unique item IDs: ${seenIds.size}`);
console.log(`Duplicate IDs: ${duplicates.length === 0 ? 'NONE' : duplicates.join(', ')}`);

if (duplicates.length > 0) process.exit(1);
