import { describe, it, expect } from 'vitest';
import handler, { handleExplainRequest } from './explain';

describe('POST /api/explain handler', () => {
  it('returns allowlisted authored IDs for valid request', async () => {
    const res = await handleExplainRequest(
      {
        labId: 'salary',
        contentVersion: '1.0.0',
        conceptId: 'equal_horizon_total',
        errorCode: 'single_period',
        locale: 'en',
      },
      'test-valid',
      { EXPLAIN_ENABLED: 'false' }
    );
    expect(res.status).toBe(200);
    expect(res.payload).toMatchObject({
      analogyId: 'ana_eq_1',
      questionId: 'q_eq_1',
      source: 'authored',
    });
  });

  it('rejects unexpected keys such as session or user identity', async () => {
    const res = await handleExplainRequest(
      {
        labId: 'salary',
        contentVersion: '1.0.0',
        conceptId: 'equal_horizon_total',
        errorCode: 'single_period',
        locale: 'en',
        userId: 'should-fail',
      },
      'test-reject',
      {}
    );
    expect(res.status).toBe(400);
  });

  it('rejects unknown concept IDs', async () => {
    const res = await handleExplainRequest(
      {
        labId: 'salary',
        contentVersion: '1.0.0',
        conceptId: 'invented_concept',
        errorCode: 'x',
        locale: 'en',
      },
      'test-unknown',
      {}
    );
    expect(res.status).toBe(400);
  });

  it('returns source: assisted only when live model selects valid concept-scoped IDs', async () => {
    const mockFetch = (async () =>
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ analogyId: 'ana_eq_2', questionId: 'q_eq_1' }) } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )) as unknown as typeof fetch;

    const res = await handleExplainRequest(
      {
        labId: 'salary',
        contentVersion: '1.0.0',
        conceptId: 'equal_horizon_total',
        errorCode: 'single_period',
        locale: 'en',
      },
      'test-live-ok',
      { EXPLAIN_ENABLED: 'true', MODEL_API_KEY: 'sk-test-key' },
      mockFetch
    );
    expect(res.status).toBe(200);
    expect(res.payload).toMatchObject({
      analogyId: 'ana_eq_2',
      questionId: 'q_eq_1',
      source: 'assisted',
    });
  });

  it('falls back to authored when live model returns a cross-concept ID', async () => {
    const mockFetch = (async () =>
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ analogyId: 'ana_water_1', questionId: 'q_eq_1' }) } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )) as unknown as typeof fetch;

    const res = await handleExplainRequest(
      {
        labId: 'salary',
        contentVersion: '1.0.0',
        conceptId: 'equal_horizon_total',
        errorCode: 'single_period',
        locale: 'en',
      },
      'test-live-cross',
      { EXPLAIN_ENABLED: 'true', MODEL_API_KEY: 'sk-test-key' },
      mockFetch
    );
    expect(res.status).toBe(200);
    expect(res.payload).toMatchObject({
      analogyId: 'ana_eq_1',
      questionId: 'q_eq_1',
      source: 'authored',
    });
  });

  it('Vercel handler rejects non-POST methods with 405', async () => {
    let statusCode = 0;
    let body: unknown = null;
    const headers: Record<string, string> = {};
    const res = {
      status(code: number) { statusCode = code; return this; },
      json(p: unknown) { body = p; return p; },
      setHeader(k: string, v: string) { headers[k] = v; },
    };
    await handler({ method: 'GET' }, res);
    expect(statusCode).toBe(405);
    expect(headers.Allow).toBe('POST');
    expect(body).toEqual({ error: 'Method not allowed' });
  });

  it('Vercel handler rejects malformed JSON string with 400', async () => {
    let statusCode = 0;
    const res = {
      status(code: number) { statusCode = code; return this; },
      json(p: unknown) { return p; },
      setHeader() {},
    };
    await handler({ method: 'POST', body: '{not-json' }, res);
    expect(statusCode).toBe(400);
  });

  it('Vercel handler returns 200 authored fallback in disabled mode', async () => {
    let statusCode = 0;
    let body: unknown = null;
    const res = {
      status(code: number) { statusCode = code; return this; },
      json(p: unknown) { body = p; return p; },
      setHeader() {},
    };
    await handler(
      {
        method: 'POST',
        body: {
          labId: 'salary',
          contentVersion: '1.0.0',
          conceptId: 'equal_horizon_total',
          errorCode: 'single_period',
          locale: 'en',
        },
      },
      res
    );
    expect(statusCode).toBe(200);
    expect(body).toMatchObject({ source: 'authored' });
  });
});
