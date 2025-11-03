## AI Product Research Agent

This application generates strategy-grade research briefs for new digital products. Enter product context and the agent will return:

- Executive summary with opportunity score.
- Market signals, personas, and competitor snapshots.
- Feature experiments, go-to-market plays, and research follow-up loops.

If an `OPENAI_API_KEY` is provided the agent upgrades to OpenAI's `gpt-4o-mini`. Without a key it falls back to an embedded heuristic playbook tuned for digital product research.

## Quickstart

Run the development server:

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) and either paste your product context or load the sample brief to see the workflow end-to-end.

### Environment Variables

```
OPENAI_API_KEY=sk-...
```

If the key is omitted the heuristic engine remains fully functional.

## Production Build

```bash
npm run lint
npm run build
```

These commands are used by CI and the Vercel deployment target.

## Tech Stack

- Next.js App Router
- Tailwind CSS with custom gradients
- Edge-ready API route (`/api/research`)
