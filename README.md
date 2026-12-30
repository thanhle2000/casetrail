# Casetrail

When a customer escalates, the history is scattered across tickets, emails, chat and issues. Casetrail puts it in one place: what went wrong, what was promised, and the original sentence behind every finding.

**Live preview:** https://the-investigator-three.vercel.app

**Status:** in development. Sources connect through Composio and tickets are read from Gmail. The AI investigation and the database are not built yet. The live preview may be behind this code. Local runs need the `COMPOSIO_*` variables listed in `.env.example`.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Check it

```bash
npm run lint
npx tsc --noEmit
npm run build
```
