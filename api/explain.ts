import { z } from 'zod';

// Self-contained allowlist matching src/content/explanations.ts so Vercel Node ESM
// serverless runtime never fails on cross-directory extensionless imports.
const ALLOWED_EXPLANATIONS: Record<string, { analogies: readonly string[]; questions: readonly string[] }> = {
  equal_horizon_total: { analogies: ['ana_eq_1', 'ana_eq_2'], questions: ['q_eq_1', 'q_eq_2'] },
  timing_minimum: { analogies: ['ana_tim_1', 'ana_tim_2'], questions: ['q_tim_1', 'q_tim_2'] },
  stock_flow: { analogies: ['ana_water_1', 'ana_water_2'], questions: ['q_water_1', 'q_water_2'] },
  base_rate: { analogies: ['ana_news_1', 'ana_news_2'], questions: ['q_news_1', 'q_news_2'] },
  contribution_margin: { analogies: ['ana_biz_1', 'ana_biz_2'], questions: ['q_biz_1', 'q_biz_2'] },
  peak_vs_total: { analogies: ['ana_grid_1', 'ana_grid_2'], questions: ['q_grid_1', 'q_grid_2'] },
};

const explainRequestSchema = z
  .object({
    labId: z.enum(['salary', 'water', 'news', 'business', 'energy']),
    contentVersion: z.enum(['1.0.0']),
    conceptId: z.enum([
      'equal_horizon_total',
      'timing_minimum',
      'stock_flow',
      'base_rate',
      'contribution_margin',
      'peak_vs_total',
    ]),
    errorCode: z.string().min(1).max(64),
    locale: z.literal('en'),
  })
  .strict();

export interface ExplainResponsePayload {
  analogyId: string;
  questionId: string;
  source: 'assisted' | 'authored';
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string, limit = 30, windowMs = 60_000): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(clientKey);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count++;
  return true;
}

export function selectAuthoredById(conceptId: string): ExplainResponsePayload {
  const entry = ALLOWED_EXPLANATIONS[conceptId] ?? ALLOWED_EXPLANATIONS.equal_horizon_total!;
  return {
    analogyId: entry.analogies[0]!,
    questionId: entry.questions[0]!,
    source: 'authored',
  };
}

const modelSelectionSchema = z
  .object({
    analogyId: z.string(),
    questionId: z.string(),
  })
  .strict();

/**
 * Validates and handles POST /api/explain requests.
 * - Never sends learner identity, free text, or raw session data to any model.
 * - Model may ONLY choose pre-approved analogy/question IDs for the requested concept.
 * - Returns source: 'assisted' ONLY when a live model responded with valid concept-scoped IDs.
 * - Any missing key, disabled flag, timeout (>3s), HTTP error, or invalid ID returns authored fallback immediately.
 */
export async function handleExplainRequest(
  body: unknown,
  clientKey = 'local',
  env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {},
  fetchImpl: typeof fetch = fetch
): Promise<{ status: number; payload: ExplainResponsePayload | { error: string } }> {
  if (!checkRateLimit(clientKey)) {
    return { status: 429, payload: { error: 'Rate limit exceeded' } };
  }

  const parsed = explainRequestSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, payload: { error: 'Invalid request payload' } };
  }

  const { conceptId, errorCode } = parsed.data;
  const fallback = selectAuthoredById(conceptId);

  const enabled = env.EXPLAIN_ENABLED === 'true';
  const apiKey = env.MODEL_API_KEY?.trim();
  const modelName = env.MODEL_NAME?.trim() || 'gpt-4o-mini';
  const endpoint = env.MODEL_API_URL?.trim() || 'https://api.openai.com/v1/chat/completions';

  if (!enabled || !apiKey) {
    return { status: 200, payload: fallback };
  }

  const entry = ALLOWED_EXPLANATIONS[conceptId];
  if (!entry || entry.analogies.length === 0 || entry.questions.length === 0) {
    return { status: 200, payload: fallback };
  }
  const validAnalogies = entry.analogies;
  const validQuestions = entry.questions;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Return JSON only: {"analogyId":"...","questionId":"..."}. Pick one analogyId and one questionId from the allowed lists. Never invent IDs or explanations.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              conceptId,
              errorCode,
              allowedAnalogies: validAnalogies,
              allowedQuestions: validQuestions,
            }),
          },
        ],
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { status: 200, payload: fallback };
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data?.choices?.[0]?.message?.content;
    if (typeof rawContent !== 'string') {
      return { status: 200, payload: fallback };
    }

    const candidate = modelSelectionSchema.safeParse(JSON.parse(rawContent));
    if (!candidate.success) {
      return { status: 200, payload: fallback };
    }

    const analogyAllowed = validAnalogies.includes(candidate.data.analogyId);
    const questionAllowed = validQuestions.includes(candidate.data.questionId);
    if (!analogyAllowed || !questionAllowed) {
      return { status: 200, payload: fallback };
    }

    return {
      status: 200,
      payload: {
        analogyId: candidate.data.analogyId,
        questionId: candidate.data.questionId,
        source: 'assisted',
      },
    };
  } catch {
    clearTimeout(timer);
    return { status: 200, payload: fallback };
  }
}

interface ServerlessReq {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessRes {
  status: (code: number) => ServerlessRes;
  json: (payload: unknown) => unknown;
  setHeader?: (name: string, value: string) => void;
}

/**
 * Vercel Serverless Function entrypoint for POST /api/explain.
 * - Rejects non-POST methods with 405
 * - Rejects malformed JSON with 400
 * - Returns structured 200 authored fallback when EXPLAIN_ENABLED=false
 */
export default async function handler(req: ServerlessReq, res: ServerlessRes) {
  res.setHeader?.('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body: unknown = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Malformed JSON body' });
    }
  }

  const fwd = req.headers?.['x-forwarded-for'];
  const clientKey = Array.isArray(fwd)
    ? (fwd[0] ?? 'unknown')
    : (typeof fwd === 'string' ? fwd.split(',')[0]?.trim() || 'unknown' : 'unknown');

  const result = await handleExplainRequest(body, clientKey);
  return res.status(result.status).json(result.payload);
}
