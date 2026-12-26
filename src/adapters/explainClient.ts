import { z } from 'zod';
import {
  APPROVED_ANALOGIES,
  APPROVED_QUESTIONS,
  getAuthoredExplanation,
} from '@/content/explanations';
import type { LabId } from '@/domain/types';

export interface ExplainRequest {
  labId: LabId;
  contentVersion: string;
  conceptId: string;
  errorCode: string;
  locale: 'en';
}

export interface ResolvedExplanation {
  analogyText: string;
  questionText: string;
  analogyId: string;
  questionId: string;
  source: 'assisted' | 'authored';
  note?: string;
}

const responseSchema = z
  .object({
    analogyId: z.string(),
    questionId: z.string(),
    source: z.enum(['assisted', 'authored']),
  })
  .strict();

/**
 * Fetches an approved explanation selection.
 * Never sends learner identity, free text, or raw session data.
 * Immediately falls back to authored text when disabled, offline, slow (>3s), or invalid.
 */
export async function requestExplanation(
  req: ExplainRequest,
  optIn: boolean
): Promise<ResolvedExplanation> {
  const fallback = getAuthoredExplanation(req.conceptId);
  const authoredResult: ResolvedExplanation = {
    analogyText: fallback.analogy.text,
    questionText: fallback.question.text,
    analogyId: fallback.analogy.id,
    questionId: fallback.question.id,
    source: 'authored',
  };

  if (!optIn || typeof fetch === 'undefined' || !navigator.onLine) {
    return authoredResult;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        labId: req.labId,
        contentVersion: req.contentVersion,
        conceptId: req.conceptId,
        errorCode: req.errorCode,
        locale: 'en',
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return { ...authoredResult, note: 'Optional service unavailable; showing authored explanation.' };
    }

    const parsed = responseSchema.safeParse(await res.json());
    if (!parsed.success) {
      return { ...authoredResult, note: 'Invalid service response; showing authored explanation.' };
    }

    const analogy = APPROVED_ANALOGIES.find(
      (a) => a.id === parsed.data.analogyId && a.conceptId === req.conceptId
    );
    const question = APPROVED_QUESTIONS.find(
      (q) => q.id === parsed.data.questionId && q.conceptId === req.conceptId
    );

    if (!analogy || !question) {
      return { ...authoredResult, note: 'Cross-concept response rejected; showing authored explanation.' };
    }

    return {
      analogyText: analogy.text,
      questionText: question.text,
      analogyId: analogy.id,
      questionId: question.id,
      source: parsed.data.source,
    };
  } catch {
    clearTimeout(timeout);
    return { ...authoredResult, note: 'Offline or timed out; showing authored explanation.' };
  }
}
