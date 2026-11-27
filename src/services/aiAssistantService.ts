import type { ChatMessage, ExtractedFact, Language, UrgencyLevel } from '../types/medcare';

export type ByokProviderId = 'groq' | 'gemini' | 'openai' | 'openrouter';

export interface ByokProviderConfig {
  id: ByokProviderId;
  label: string;
  endpoint: string;
  placeholder: string;
  defaultModel: string;
  models: { id: string; label: string }[];
  supportsJsonMode: boolean;
}

export const BYOK_PROVIDERS: Record<ByokProviderId, ByokProviderConfig> = {
  groq: {
    id: 'groq',
    label: 'Groq (Free Tier)',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    placeholder: 'gsk_...',
    defaultModel: 'openai/gpt-oss-20b',
    models: [
      { id: 'openai/gpt-oss-20b', label: 'openai/gpt-oss-20b (Recommended)' },
      { id: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile' },
      { id: 'qwen/qwen3-32b', label: 'qwen/qwen3-32b' }
    ],
    supportsJsonMode: true
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini (Free Tier)',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    placeholder: 'AIza...',
    defaultModel: 'gemini-2.5-flash',
    models: [
      { id: 'gemini-2.5-flash', label: 'gemini-2.5-flash' },
      { id: 'gemini-2.5-flash-lite', label: 'gemini-2.5-flash-lite (Fast)' }
    ],
    supportsJsonMode: true
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    placeholder: 'sk-...',
    defaultModel: 'gpt-4o-mini',
    models: [
      { id: 'gpt-4o-mini', label: 'gpt-4o-mini' },
      { id: 'gpt-4.1-mini', label: 'gpt-4.1-mini' }
    ],
    supportsJsonMode: true
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter (Multi-Model)',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    placeholder: 'sk-or-...',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
    models: [
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B (Free)' },
      { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' }
    ],
    supportsJsonMode: false
  }
};

// Kept strictly internal in background code (not exposed in patient UI)
const DEFAULT_AI_PROXY_URL = 'https://medcare.clbrsnc.workers.dev';
const DEFAULT_PROXY_MODEL = 'openai/gpt-oss-20b';

export function detectProviderFromApiKey(rawKey: string): ByokProviderId | null {
  const key = rawKey.trim();
  if (!key) return null;
  if (key.startsWith('gsk_')) return 'groq';
  if (key.startsWith('AIza')) return 'gemini';
  if (key.startsWith('sk-or-')) return 'openrouter';
  if (key.startsWith('sk-')) return 'openai';
  return null;
}

export function sanitizeClinicalAiText(text?: string): string {
  if (!text) return '';
  return text
    .replace(/\b(you have|diagnosed with|confirmed diagnosis of)\b/gi, 'possible explanation includes')
    .replace(
      /\b(Crocin|Dolo|Calpol|Pan-D|Pan 40|Augmentin|Azithral|Allegra|Montair|Omez|Gelusil|Digene)\b/gi,
      '[Generic INN Recommended — Check Label]'
    );
}

function parseJsonResponseSafely(rawContent: string): Record<string, unknown> {
  const trimmed = (rawContent || '').trim();
  if (!trimmed) return {};
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      try {
        return JSON.parse(fenced[1].trim());
      } catch {
        // continue
      }
    }
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        // continue
      }
    }
    return {};
  }
}

export async function checkDefaultAiProxyAvailable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${DEFAULT_AI_PROXY_URL}/api/v1/health`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.aiConfigured);
  } catch {
    return false;
  }
}

export interface ClinicalAiResponse {
  reply: string;
  explanations: string[];
  selfCare: string[];
  recommendedSpecialty: string;
  urgency: UrgencyLevel;
  isComplete: boolean;
}

export interface ClinicalAiCallResult {
  ok: boolean;
  data?: ClinicalAiResponse;
  failureSource?: 'proxy' | 'byok';
}

export async function queryClinicalAiAssistant(args: {
  mode: 'proxy' | 'byok';
  byokProvider: ByokProviderId;
  byokApiKey: string;
  byokModel: string;
  userText: string;
  history: ChatMessage[];
  facts: ExtractedFact[];
  attachedNotes: string;
  language: Language;
  userTurnCount: number;
}): Promise<ClinicalAiCallResult> {
  const useByok = args.mode === 'byok' && Boolean(args.byokApiKey.trim());
  const provider = BYOK_PROVIDERS[args.byokProvider];
  const endpoint = useByok ? provider.endpoint : `${DEFAULT_AI_PROXY_URL}/api/v1/ai/assess`;

  const systemPrompt = `You are MedCare Pro (Mindful Medical Mapping), a cautious, empathetic, evidence-grounded adult (18+) clinical triage and healthcare-navigation assistant in India.
UNDERSTANDING USER INPUTS:
- Users may write in English, Bengali script (বাংলা), or Romanized Banglish (e.g., "gash hoyeche" / "গাস হয়েছে" = gas/acidity, "konota nei" = none of these).
- If the user says "none of these" / "konota nei" / "কোনোটা নেই", politely ask them to describe their physical symptom in their own words (where and since when), with isComplete: false.
- Review conversation history and NEVER repeat a question already asked. Ask ONE targeted follow-up question per turn.
- By User Turn 3 (current turn: ${args.userTurnCount}), set "isComplete": true and summarize next steps.
CRITICAL SAFETY RULES:
1. Never claim a definitive diagnosis ("you have X"). Use "possible explanations".
2. Never prescribe antibiotics, steroids, controlled drugs, or prescription-only medicines.
3. Never use commercial brand names; use generic INN names only (e.g., Paracetamol, Cetirizine, ORS).
4. Respond in ${args.language === 'bn' ? 'natural Bengali (বাংলা) keeping generic medicine names in Latin script' : 'clear, empathetic English'}.
5. Return ONLY valid JSON with keys:
   "reply": string,
   "explanations": string[],
   "selfCare": string[],
   "recommendedSpecialty": string,
   "urgency": "GREEN" | "YELLOW" | "AMBER",
   "isComplete": boolean`;

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (useByok) {
      headers['Authorization'] = `Bearer ${args.byokApiKey.trim()}`;
    }

    const formattedHistory = (args.history || [])
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.text)
      .slice(-10)
      .map((m) => ({ role: m.role, content: String(m.text).slice(0, 800) }));

    const body = !useByok
      ? JSON.stringify({
          message: args.userText,
          history: (args.history || []).slice(-10),
          facts: args.facts,
          attachedNotes: args.attachedNotes,
          language: args.language,
          userTurnCount: args.userTurnCount,
          model: DEFAULT_PROXY_MODEL
        })
      : JSON.stringify({
          model: args.byokModel || provider.defaultModel,
          temperature: 0.2,
          ...(provider.supportsJsonMode ? { response_format: { type: 'json_object' } } : {}),
          messages: [
            { role: 'system', content: systemPrompt },
            ...formattedHistory,
            {
              role: 'user',
              content: `Latest user statement: "${args.userText}"\nTurn: ${args.userTurnCount}\nExtracted session facts: ${JSON.stringify(args.facts)}\nAttached notes: "${args.attachedNotes || 'None'}"`
            }
          ]
        });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    const res = await fetch(endpoint, { method: 'POST', headers, body, signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      return { ok: false, failureSource: useByok ? 'byok' : 'proxy' };
    }

    const rawData = await res.json();
    const parsed: Record<string, unknown> = !useByok
      ? rawData
      : parseJsonResponseSafely(String(rawData?.choices?.[0]?.message?.content || ''));

    const reply = sanitizeClinicalAiText(String(parsed.reply || ''));
    if (!reply) {
      return { ok: false, failureSource: useByok ? 'byok' : 'proxy' };
    }

    return {
      ok: true,
      data: {
        reply,
        explanations: Array.isArray(parsed.explanations)
          ? parsed.explanations.map((x) => sanitizeClinicalAiText(String(x)))
          : [],
        selfCare: Array.isArray(parsed.selfCare)
          ? parsed.selfCare.map((x) => sanitizeClinicalAiText(String(x)))
          : [],
        recommendedSpecialty: String(parsed.recommendedSpecialty || 'General Physician'),
        urgency: (['GREEN', 'YELLOW', 'AMBER'].includes(String(parsed.urgency))
          ? String(parsed.urgency)
          : 'YELLOW') as UrgencyLevel,
        isComplete: Boolean(parsed.isComplete) || args.userTurnCount >= 3
      }
    };
  } catch {
    return { ok: false, failureSource: useByok ? 'byok' : 'proxy' };
  }
}
