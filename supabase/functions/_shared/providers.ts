// Shared AI provider fallback chain: Groq -> OpenRouter -> Direct Gemini -> Deterministic Non-AI Fallback
// Secrets live ONLY in Supabase Edge Function runtime (Deno.env). Never logged or exposed.

export interface LlmResult {
  text: string;
  provider: 'groq' | 'openrouter' | 'gemini' | 'non-ai-fallback';
  model: string;
  latencyMs: number;
  isFallback: boolean;
}

interface ProviderAttempt {
  name: 'groq' | 'openrouter' | 'gemini';
  model: string;
  run: (systemPrompt: string, userPrompt: string, failedProviders: string[]) => Promise<string>;
}

const TIMEOUT_MS = 14000;

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500 || status === 408;
}

export async function runProviderChain(
  systemPrompt: string,
  userPrompt: string,
  deterministicFallback: () => string,
): Promise<LlmResult> {
  const groqKey = Deno.env.get('GROQ_API_KEY')?.trim();
  const openRouterKey = Deno.env.get('OPENROUTER_API_KEY')?.trim();
  const geminiKey = Deno.env.get('GEMINI_API_KEY')?.trim();

  const providers: ProviderAttempt[] = [];

  if (groqKey) {
    providers.push({
      name: 'groq',
      model: 'llama-3.3-70b-versatile',
      run: async (sys, usr) => {
        const res = await fetchWithTimeout('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            temperature: 0.3,
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: usr },
            ],
          }),
        });
        if (!res.ok) {
          const err = new Error(`HTTP_${res.status}`);
          (err as Error & { status?: number }).status = res.status;
          throw err;
        }
        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim() ?? '';
      },
    });
  }

  if (openRouterKey) {
    providers.push({
      name: 'openrouter',
      model: 'google/gemini-2.0-flash-001',
      run: async (sys, usr, failed) => {
        const payload: Record<string, unknown> = {
          model: 'google/gemini-2.0-flash-001',
          temperature: 0.3,
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: usr },
          ],
        };
        if (failed.length > 0) {
          payload.provider = { ignore: failed };
        }
        const res = await fetchWithTimeout('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openRouterKey}`,
            'X-Title': 'Kutiro Social Commerce',
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = new Error(`HTTP_${res.status}`);
          (err as Error & { status?: number }).status = res.status;
          throw err;
        }
        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim() ?? '';
      },
    });
  }

  if (geminiKey) {
    providers.push({
      name: 'gemini',
      model: 'gemini-2.0-flash',
      run: async (sys, usr) => {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
        const res = await fetchWithTimeout(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sys }] },
            contents: [{ role: 'user', parts: [{ text: usr }] }],
            generationConfig: { temperature: 0.3 },
          }),
        });
        if (!res.ok) {
          const err = new Error(`HTTP_${res.status}`);
          (err as Error & { status?: number }).status = res.status;
          throw err;
        }
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
      },
    });
  }

  const failedProviders: string[] = [];

  for (const provider of providers) {
    const start = Date.now();
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const text = await provider.run(systemPrompt, userPrompt, failedProviders);
        if (text) {
          console.info(JSON.stringify({ event: 'ai_router_ok', provider: provider.name, model: provider.model, latencyMs: Date.now() - start }));
          return {
            text,
            provider: provider.name,
            model: provider.model,
            latencyMs: Date.now() - start,
            isFallback: false,
          };
        }
      } catch (e) {
        const err = e as Error & { status?: number };
        const status = err.status ?? 500;
        console.warn(JSON.stringify({ event: 'ai_router_err', provider: provider.name, model: provider.model, status, attempt, latencyMs: Date.now() - start }));
        // Never hide invalid-key / permission / validation errors (400/401/403)
        if (status === 400 || status === 401 || status === 403) {
          throw new Error(`Provider ${provider.name} configuration/permission error (${status}).`);
        }
        if (!isRetryableStatus(status) || attempt === 1) {
          failedProviders.push(provider.name);
          break;
        }
      }
    }
  }

  // Deterministic non-AI fallback when no keys or all providers fail transiently
  return {
    text: deterministicFallback(),
    provider: 'non-ai-fallback',
    model: 'deterministic-template-v1',
    latencyMs: 2,
    isFallback: true,
  };
}
