MedCare Pro — Mindful Medical Mapping

An adult (18+), bilingual (English / বাংলা) health-information, deterministic clinical triage, and PIN-code-aware healthcare navigation companion built on a ₹0 zero-cost-first architecture.

1. Preserved Product & Safety Decisions

Brand & Visual Identity:

Full-bleed transparent MedCare Pro emblem (outer red guide ring removed), deep navy (#003B5C), harmonized oceanic header/footer (#0A4D68), medical teal (#008B9A), aqua (#18B6A8), and coral-red (#E05A47) emergency accents.

Tagline: Mindful Medical Mapping.

Three-Layer Clinical Safety Architecture:

Layer A (Deterministic Safety Engine): Screens for life-threatening red flags (112 India emergency alert) and enforces the 18+ adult boundary before any AI reasoning.

Layer B (20 Core Adult Pathways + Specialist Router): Covers 20 common adult symptom pathways across Infectious/Fever, Respiratory/ENT, Gastrointestinal, Pain/Neuro, Musculoskeletal, and Skin/UTI—and routes out-of-scope concerns to the appropriate specialist.

Layer C (Groq AI Hybrid Adapter): Uses Groq (llama-3.3-70b-versatile / openai/gpt-oss-20b) via a Cloudflare Worker proxy (or session-only BYOK) with generic INN-only enforcement (zero commercial brand names, zero definitive diagnosis claims) and automatic offline fallback.

Time- & PIN-Code-Aware Healthcare Navigation:

Resolves any 6-digit Indian PIN code via India Post PIN API + OpenStreetMap Nominatim.

Differential Search Radii: Pharmacies searched locally within 8 km (expandable to 10 / 15 / 25 km); Hospitals and multi-specialty referral centres searched up to 65 km.

Merges ABDM HFR, data.gov.in, OpenStreetMap Overpass, Cashless TPA / IIB ROHINI / PM-JAY / Swasthya Sathi networks, and Google Maps embeds/deep links with Nearest Distance First default sorting + A–Z / Verified Hours / Cashless TPA sorting.

Session-Only Privacy & Clinician Handover:

Zero server persistence or health logs.

Supports client-side Prescription / Diagnostic Report attachment and consent-gated Print / Save as PDF consultation summaries.

2. Recommended Clean Modular Repository Layout

medcare-pro/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   └── BrandLogo.jsx          # Full-bleed transparent MedCare Pro emblem
│   │   ├── data/
│   │   │   ├── translations.js        # English & Bengali (বাংলা) UI strings
│   │   │   ├── clinicalPathways.js    # 20 core adult pathways & quick symptom chips
│   │   │   └── facilityRegistry.js    # ABDM HFR, data.gov.in & TPA reference dataset
│   │   ├── engine/
│   │   │   ├── safetyEngine.js        # Layer A red-flag (112), 18+ gate & brand sanitizer
│   │   │   └── careSearchEngine.js    # 8-step PIN geocoding, OSM Overpass & sorting
│   │   ├── App.jsx                    # Main responsive shell & 6-tab workspace
│   │   └── main.jsx
│   └── package.json
├── worker/
│   ├── worker.js                      # Cloudflare Worker proxy (protects GROQ_API_KEY)
│   └── wrangler.jsonc
├── documentation/
│   └── MASTER_SPEC.md
└── README.md


3. Zero-Cost Deployment Steps (GitHub + Cloudflare)

Step A: Deploy the Edge AI Proxy on Cloudflare Workers (Free Tier)

cd worker
npx wrangler login
npx wrangler secret put GROQ_API_KEY
npx wrangler deploy


Copy your deployed Worker URL (e.g., https://medcare-pro-api.<your-subdomain>.workers.dev).

Step B: Deploy the Frontend on Cloudflare Pages or GitHub Pages (Free Tier)

cd frontend
npm install
npm run build


Cloudflare Pages: Connect your GitHub repo, set root directory to frontend, build command npm run build, output directory dist.

Connect Worker: Open AI & Registry Setup in the top bar of MedCare Pro and paste your Worker URL (or hardcode DEFAULT_WORKER_URL in App.jsx for community-wide zero-config access).