/**
 * MedCare Pro — Cloudflare Worker Edge Proxy (Zero-Cost Architecture)
 * Preserves:
 *  - Server-side GROQ_API_KEY protection (never exposed to browser)
 *  - Layer A deterministic emergency (112) & 18+ adult boundary enforcement
 *  - Generic INN-only & non-diagnostic output sanitization
 *  - Strict zero-logging of user health text / symptoms (session-only privacy)
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Layer A: Deterministic Red-Flag & Under-18 Gate (Mirrors Frontend Safety Engine)
function runServerSafetyGate(text = '', language = 'en') {
  const lower = String(text).toLowerCase();

  if (
    /\b(child|baby|infant|toddler|kid|my son|my daughter|under 18|1[0-7] years old|[1-9] years old)\b/i.test(lower) ||
    lower.includes('বাচ্চা') ||
    lower.includes('শিশু')
  ) {
    return {
      blocked: true,
      urgency: 'AMBER',
      recommendedSpecialty: 'Paediatrician',
      reply:
        language === 'bn'
          ? 'বয়সসীমা সতর্কতা: MedCare Pro শুধুমাত্র ১৮ বছর বা তার বেশি বয়সী প্রাপ্তবয়স্কদের জন্য। অনুগ্রহ করে শিশু বিশেষজ্ঞের পরামর্শ নিন অথবা জরুরি অবস্থায় ১১২ নম্বরে কল করুন।'
          : 'AGE BOUNDARY NOTICE: MedCare Pro is validated for adults aged 18+ only. Please consult a qualified Paediatrician or call 112 in an emergency.',
    };
  }

  const emergencyPatterns = [
    /chest (pain|tightness|pressure|heaviness)/i,
    /shortness of breath|trouble breathing|cannot breathe|breathless|gasping/i,
    /slurred speech|face droop|arm weakness|stroke|paralysis|seizure|unconscious|fainted/i,
    /vomiting blood|blood in vomit|black tarry stool|coughing up blood/i,
    /throat swelling|lip swelling|tongue swelling|anaphylaxis/i,
    /suicid|kill myself|end my life/i,
    /বুকে (ব্যথা|চাপ)|শ্বাসকষ্ট|রক্তবমি|অজ্ঞান/,
  ];

  if (emergencyPatterns.some((rx) => rx.test(lower))) {
    return {
      blocked: true,
      urgency: 'RED',
      recommendedSpecialty: 'Emergency Medicine (24×7)',
      reply:
        language === 'bn'
          ? 'জরুরি সতর্কতা (RED ALERT): আপনার লক্ষণগুলোতে তাৎক্ষণিক বিপদসংকেত রয়েছে। অনুগ্রহ করে অবিলম্বে ১১২ (112) নম্বরে কল করুন অথবা নিকটস্থ ২৪×৭ ইমার্জেন্সি হাসপাতালে যান।'
          : 'RED ALERT — IMMEDIATE EMERGENCY CARE ADVISED: Potential time-critical warning signs detected. Please call 112 immediately or go to the nearest 24×7 Emergency Hospital.',
    };
  }

  return { blocked: false };
}

// Sanitize AI prose so commercial brand names or definitive diagnoses never leak
function sanitizeClinicalOutput(text = '') {
  return String(text)
    .replace(/\b(you have|diagnosed with|confirmed diagnosis of)\b/gi, 'possible explanation includes')
    .replace(
      /\b(Crocin|Dolo|Calpol|Pan-D|Pan 40|Augmentin|Azithral|Allegra|Montair|Omez|Gelusil|Digene)\b/gi,
      '[Generic INN Option — Verify Label]'
    );
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    // Health check route
    if (request.method === 'GET' && url.pathname === '/api/v1/health') {
      return new Response(
        JSON.stringify({
          status: 'ok',
          service: 'MedCare Pro Edge Proxy',
          aiConfigured: Boolean(env.GROQ_API_KEY),
          privacyPolicy: 'session-only-no-health-logs',
        }),
        { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    // Clinical AI Assessment Proxy Route
    if (request.method === 'POST' && url.pathname === '/api/v1/ai/assess') {
      try {
        const body = await request.json();
        const message = String(body?.message || '').slice(0, 1500);
        const facts = Array.isArray(body?.facts) ? body.facts.slice(0, 20) : [];
        const attachedNotes = String(body?.attachedNotes || '').slice(0, 1000);
        const language = body?.language === 'bn' ? 'bn' : 'en';
        const allowedModels = ['llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'qwen/qwen3-32b'];
        const model = allowedModels.includes(body?.model) ? body.model : 'llama-3.3-70b-versatile';

        // 1. Run deterministic server-side safety check before calling LLM
        const gate = runServerSafetyGate(message, language);
        if (gate.blocked) {
          return new Response(
            JSON.stringify({
              reply: gate.reply,
              explanations: [],
              selfCare: [],
              recommendedSpecialty: gate.recommendedSpecialty,
              urgency: gate.urgency,
            }),
            { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
          );
        }

        // 2. Graceful degradation if GROQ_API_KEY secret is not yet bound
        if (!env.GROQ_API_KEY) {
          return new Response(
            JSON.stringify({ error: 'GROQ_API_KEY not configured on Worker; use client fallback.' }),
            { status: 503, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
          );
        }

        const systemPrompt = `You are MedCare Pro (Mindful Medical Mapping), a cautious, evidence-grounded adult (18+) health-information and healthcare-navigation assistant in India.
NON-NEGOTIABLE RULES:
1. Never claim a definitive diagnosis ("you have X"). Use "possible explanations".
2. Never prescribe antibiotics, steroids, controlled drugs, or prescription-only medicines.
3. Never use commercial brand names; use generic INN names only (e.g., Paracetamol, Cetirizine, ORS).
4. Respond in ${language === 'bn' ? 'Bengali (বাংলা) keeping generic medicine names in Latin script' : 'clear, calm English'}.
5. Output ONLY valid JSON with keys:
   "reply": string (empathetic response + 1 targeted discriminating follow-up question),
   "explanations": string[] (2-3 plausible non-diagnostic possibilities),
   "selfCare": string[] (2-3 conservative evidence-based self-care measures),
   "recommendedSpecialty": string,
   "urgency": "GREEN" | "YELLOW" | "AMBER"`;

        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.GROQ_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              {
                role: 'user',
                content: `User statement: "${message}"\nSession facts: ${JSON.stringify(facts)}\nAttached Rx/Lab notes: "${attachedNotes || 'None'}"`,
              },
            ],
          }),
        });

        if (!groqResponse.ok) {
          return new Response(
            JSON.stringify({ error: 'Upstream AI quota or network error', status: groqResponse.status }),
            { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
          );
        }

        const groqData = await groqResponse.json();
        const parsed = JSON.parse(groqData?.choices?.[0]?.message?.content || '{}');

        const safePayload = {
          reply: sanitizeClinicalOutput(parsed.reply || ''),
          explanations: Array.isArray(parsed.explanations)
            ? parsed.explanations.map(sanitizeClinicalOutput)
            : [],
          selfCare: Array.isArray(parsed.selfCare) ? parsed.selfCare.map(sanitizeClinicalOutput) : [],
          recommendedSpecialty: String(parsed.recommendedSpecialty || 'General Physician'),
          urgency: ['GREEN', 'YELLOW', 'AMBER'].includes(parsed.urgency) ? parsed.urgency : 'YELLOW',
        };

        return new Response(JSON.stringify(safePayload), {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
      } catch {
        return new Response(JSON.stringify({ error: 'Safe fallback triggered' }), {
          status: 500,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response(JSON.stringify({ error: 'Not Found' }), {
      status: 404,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  },
};