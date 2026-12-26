import { z } from 'zod';

export const labIdSchema = z.enum(['salary', 'water', 'news', 'business', 'energy']);

export const assessmentItemSchema = z
  .object({
    id: z.string().min(1),
    lab: labIdSchema,
    concept: z.string().min(1),
    conceptLabel: z.string().min(1),
    prompt: z.string().min(1),
    unit: z.string(),
    options: z.array(z.string().min(1)).min(2),
    key: z.string().min(1),
    reasons: z.record(z.string(), z.string().min(1)),
    correctReason: z.string().min(1),
    misconceptionByReason: z.record(z.string(), z.string().min(1)),
    worked: z.string().min(1),
    form: z.enum(['A', 'B', 'C', 'practice']),
    isApplied: z.boolean().optional(),
    constraintSummary: z.string().optional(),
  })
  .superRefine((item, ctx) => {
    if (!item.options.includes(item.key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Item ${item.id}: answer key "${item.key}" not found in options`,
      });
    }
    const uniqueOptions = new Set(item.options);
    if (uniqueOptions.size !== item.options.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Item ${item.id}: options must be unique`,
      });
    }
    if (!(item.correctReason in item.reasons)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Item ${item.id}: correctReason "${item.correctReason}" not found in reasons`,
      });
    }
  });

export const sceneSchema = z.object({
  step: z.number().int().min(1).max(12),
  title: z.string().min(1),
  dateLabel: z.string().min(1),
  shortDate: z.string().min(1),
  narrative: z.string().min(1),
  artifactType: z.enum(['invoice', 'ticket', 'email', 'bill', 'statement', 'pitch', 'basket', 'shift', 'course', 'travel', 'repair', 'calendar', 'tank', 'matrix', 'orderbook', 'load']),
  artifactTitle: z.string().min(1),
  artifactMeta: z.string().min(1),
  artifactLines: z.array(z.object({ label: z.string(), value: z.string(), tone: z.enum(['neutral', 'pos', 'neg', 'muted']).optional() })),
  assumptions: z.array(z.string().min(1)).min(1),
  question: z.string().min(1),
  predictionUnit: z.string(),
  predictionPlaceholder: z.string(),
  predictionHint: z.string(),
  options: z.array(z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    detail: z.string().min(1),
    tag: z.string().optional(),
  })).min(2),
  rationaleOptions: z.array(z.object({
    id: z.string().min(1),
    label: z.string().min(1),
  })).min(2),
  concept: z.string().optional(),
  repairConcept: z.string().optional(),
  discussionPrompt: z.string().min(1),
  causeTemplate: z.string().min(1),
});

export const labPackageSchema = z.object({
  id: labIdSchema,
  version: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  horizon: z.number().int().min(1).max(12),
  stepUnit: z.string().min(1),
  concepts: z.array(z.object({ id: z.string(), label: z.string() })).min(1),
  scenes: z.array(sceneSchema).min(1),
  items: z.array(assessmentItemSchema).min(1),
});

export type SceneContent = z.infer<typeof sceneSchema>;
export type LabPackageContent = z.infer<typeof labPackageSchema>;

export function validateLabPackage(pkg: unknown): { ok: true; data: LabPackageContent } | { ok: false; errors: string[] } {
  const result = labPackageSchema.safeParse(pkg);
  if (!result.success) {
    return { ok: false, errors: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
  }
  const seenIds = new Set<string>();
  const errors: string[] = [];
  for (const item of result.data.items) {
    if (seenIds.has(item.id)) errors.push(`Duplicate item ID: ${item.id}`);
    seenIds.add(item.id);
  }
  for (const scene of result.data.scenes) {
    const optIds = new Set<string>();
    for (const o of scene.options) {
      if (optIds.has(o.id)) errors.push(`Duplicate option ID ${o.id} in scene ${scene.step}`);
      optIds.add(o.id);
    }
  }
  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, data: result.data };
}
