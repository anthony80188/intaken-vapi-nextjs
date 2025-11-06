# Intaken

Standalone voice intake application connecting to Vapi's real-time voice API. Intaken guides users through a structured four-step workflow — **Setup → Voice Session → Review & Edit → Export** — converting spoken conversations into clean, structured, exportable records.

**Live demo:** [nextjs-vapi-voice-intake.vercel.app](https://nextjs-vapi-voice-intake.vercel.app/)

---

## Purpose

Demonstrates how real-time voice conversation, structured data extraction, and document generation can be composed into a guided intake workflow. Applicable to client onboarding, consultation prep, field assessments, intake interviews, and any domain where a spoken conversation needs to produce a structured output document.

---

## Feature highlights

- **Multi-step voice intake flow** — Setup, Voice Session, Review & Edit, Export as a linear wizard with animated step transitions
- **Real-time transcript rendering** — auto-scroll, speaker distinction, and live search across transcript entries
- **Live section progress tracking** — sections update as the conversation progresses
- **Structured summary review** — inline editing of AI-extracted section content before export
- **Multi-format export** — plain text, clipboard copy, or JSON with full session metadata and AI-draft notice

---

## Architecture highlights

- **Next.js 16 App Router** with Zustand for client state management across three focused stores (session, transcript, summary)
- **Vapi Web SDK** wrapped behind a `VapiAdapter` interface — swap voice providers without touching feature components
- **Zod-validated schemas** as the single source of truth for all data shapes and TypeScript types
- **Template-driven intake sections** — add or modify intake templates as plain TypeScript objects with no downstream code changes

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx
│   └── page.tsx            # Main page with step routing
├── components/
│   ├── setup/              # Session config form + system status panel
│   ├── voice-session/      # Call controls, progress sidebar, live notes
│   ├── transcript/         # Real-time transcript panel with search
│   ├── summary/            # Structured review with inline editing
│   ├── export/             # Export with copy/download + JSON preview
│   ├── step-indicator.tsx  # Wizard progress bar
│   └── event-log.tsx       # Debug event log drawer
├── lib/
│   ├── schemas.ts          # Zod schemas for all data shapes
│   ├── templates.ts        # Intake template definitions (configurable)
│   ├── transcript-utils.ts # Formatting, search, plain-text export
│   ├── summary-mapper.ts   # Export generation, completion calculation
│   ├── env.ts              # Environment variable access
│   └── vapi/
│       ├── types.ts        # VapiAdapter interface
│       ├── live-adapter.ts # Real Vapi Web SDK wrapper
│       └── index.ts        # Barrel export
└── store/
    ├── session-store.ts    # App step, call status, config
    ├── transcript-store.ts # Transcript entries
    └── summary-store.ts    # Section data and extractions
```

---

## How the Vapi integration works

1. `VapiAdapter` defines the interface: `init`, `start`, `stop`, `setMuted`, `on` (events), `destroy`.
2. `createLiveAdapter(publicKey)` instantiates the Vapi Web SDK and maps its events:
   - `call-start` / `call-end` → call status updates in session store
   - `message` (transcript, final) → transcript entries appended to transcript store
   - `error` → error handling
3. If an `assistantId` is configured, `start()` uses it. Otherwise an inline assistant is created with a default system prompt, voice, and opening message.
4. The adapter is initialized in `VoiceSessionView` and wired directly to Zustand stores.

---

## Quick start

```bash
npm install
cp .env.local.example .env.local
# Add your Vapi keys to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

```env
NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key
NEXT_PUBLIC_VAPI_ASSISTANT_ID=your_assistant_id  # optional
```

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_VAPI_PUBLIC_KEY` | Yes | Your Vapi public API key from the [Vapi dashboard](https://dashboard.vapi.ai) |
| `NEXT_PUBLIC_VAPI_ASSISTANT_ID` | No | Pre-configured assistant ID. If omitted, an inline assistant config is used. |

---

## Extending Intaken

### Add a new intake template

Edit `src/lib/templates.ts` and add an entry to the `templates` array. Each template requires `id`, `name`, `description`, and a `sections` array — no other code changes needed.

### Add extraction logic

In `VoiceSessionView`, subscribe to transcript updates and call `useSummaryStore.updateSection()` to populate sections with extracted content as the conversation progresses.

### Swap voice providers

Implement the `VapiAdapter` interface from `lib/vapi/types.ts` for your provider, then replace the adapter creation in `VoiceSessionView`.

### Add email delivery

Replace the placeholder in `ExportView` with a call to your email API (e.g., Resend, SendGrid, or a Next.js API route).

---

## Current placeholder areas

| Feature | Status |
|---------|--------|
| Email delivery | UI placeholder — wire your email API |
| Section extraction | Manual for now — connect your NLP/LLM extraction |
| Section progress tracking | Updates from store — connect to extraction logic |

---

## Tech stack

- [Next.js 16](https://nextjs.org/) — App Router, Turbopack
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Zustand](https://zustand-demo.pmnd.rs/)
- [Zod](https://zod.dev/)
- [Framer Motion](https://www.framer.com/motion/)
- [Vapi Web SDK](https://docs.vapi.ai/)
- [Lucide Icons](https://lucide.dev/)
