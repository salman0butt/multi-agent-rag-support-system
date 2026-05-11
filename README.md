# Multi-Agent RAG Support System

A production-style **multi-agent customer support system** for an ed-tech platform (Coder's Gyan), built with **LangGraph** and **Retrieval-Augmented Generation**.

A front-desk agent classifies each incoming message and routes it to a specialized team — **Marketing** (offers, promo codes, campaigns) or **Learning Support** (courses, syllabus, study paths) — each with its own tools, prompts, and tool-execution loop. Knowledge for the learning team is grounded in a Pinecone vector store backed by Google embeddings.

> Demonstrates: multi-agent orchestration, conditional graph routing, structured-output classification, tool-calling agents, RAG, persistent conversation memory, and an extensible team-factory pattern.

---

## Architecture

```
                ┌─────────────────────────────┐
   user ──────▶ │   Front Desk (router)       │ ──── conversational reply ──▶ user
                │   LLM responder +           │
                │   structured-output         │
                │   classifier (Zod schema)   │
                └──────┬───────────────┬──────┘
                       │               │
              MARKETING│       LEARNING│
                       ▼               ▼
              ┌────────────────┐   ┌────────────────┐
              │ Marketing Agent│   │ Learning Agent │
              │  + offers tool │   │  + KB retriever│ ──▶ Pinecone (RAG)
              └───────┬────────┘   └───────┬────────┘
                      │ ToolNode loop      │ ToolNode loop
                      ▼                    ▼
                  tool result ─▶ agent ─▶ END
```

- **Front desk** generates a user-facing reply *and* a structured `{ nextRepresentative: 'MARKETING' | 'LEARNING' | 'RESPOND' }` decision in the same turn.
- **Teams** are defined declaratively (`src/agents/teams.ts`) and wired by a generic `wireTeam` factory that builds the agent-node ↔ tool-node loop automatically — adding a new team is a single config entry.
- **State** is `MessagesAnnotation` extended with `nextRepresentative`, persisted via `MemorySaver` checkpoints keyed by thread id so the CLI keeps multi-turn context.

## Tech stack

| Layer | Choice |
|---|---|
| Orchestration | [LangGraph](https://langchain-ai.github.io/langgraphjs/) (StateGraph + ToolNode + MemorySaver) |
| LLM | Groq — `openai/gpt-oss-120b` (fast, low-cost inference) |
| Embeddings | Google Generative AI — `gemini-embedding-001` |
| Vector store | Pinecone (serverless) |
| Doc loading | LangChain `PDFLoader` + `RecursiveCharacterTextSplitter` (chunk 500 / overlap 100) |
| Validation | Zod (structured LLM outputs) |
| Runtime | Bun + TypeScript (strict) |

## Project layout

```
src/
├── agents/
│   ├── front-desk.ts      # router: LLM reply + structured classification
│   ├── team-factory.ts    # generic agent↔tools subgraph builder
│   ├── teams.ts           # declarative team registry
│   └── types.ts
├── tools/
│   ├── learning.ts        # Pinecone-backed KB retriever tool
│   └── marketing.ts       # offers/discounts tool
├── vector/
│   ├── store.ts           # lazy-init Pinecone + Google embeddings client
│   ├── ingest.ts          # PDF → chunks → embeddings → Pinecone
│   └── ingest-cli.ts      # `bun run ingest`
├── graph.ts               # StateGraph assembly + MemorySaver checkpointing
├── state.ts               # MessagesAnnotation + nextRepresentative
├── model.ts               # Groq chat model
├── prompts.ts             # system prompts (front-desk, marketing, learning)
├── env.ts                 # fail-fast env validation
├── nodes.ts               # node name constants
└── main.ts                # interactive CLI with streaming output
```

## Quick start

### 1. Prerequisites

- [Bun](https://bun.com) ≥ 1.3
- API keys for: **Groq**, **Google AI Studio** (for embeddings), **Pinecone** (with a pre-created index whose dimension matches `gemini-embedding-001`)

### 2. Install & configure

```bash
bun install
cp .env.example .env   # then fill in the four keys
```

`.env`:

```
GROQ_API_KEY=...
GOOGLE_API_KEY=...
PINECONE_API_KEY=...
PINECONE_INDEX_NAME=...
```

### 3. Ingest the knowledge base

A sample knowledge-base PDF (`cg-knowledge-base.pdf`) is included. To index it into Pinecone:

```bash
bun run ingest
# or with a custom PDF:
bun run src/vector/ingest-cli.ts ./path/to/your.pdf
```

### 4. Chat with the agent

```bash
bun start
# or with an initial question:
bun start "what offers do you have right now?"
```

You'll see streaming output annotated with the active node — useful for visualizing the graph traversal:

```
you > what discounts do you have?
assistant > Let me transfer you to our marketing team — one moment.
  [marketingSupport] → tool call: offers_query_tool({})
  [marketingTools] ← offers_query_tool: [{"code":"LAUNCH","discount_percent":30}, ...]
assistant > We currently have LAUNCH (30% off) and FIRST_20 (20% off). ...
```

Type `/exit` or `/quit` to leave.

## Design highlights

**Extensible team factory.** Adding a new team is a single object literal in `teams.ts` — `wireTeam` generates the agent node, tool node, agent↔tool edge, and conditional routing automatically.

**Two LLM calls per front-desk turn, by design.** The first generates a natural user-facing reply; the second runs a Zod-typed `withStructuredOutput` classifier on the same conversation to decide routing. This separates *what the user sees* from *what the graph does*, and keeps the responder prompt free of routing semantics.

**Lazy-init vector store.** `getVectorStore()` memoizes the Pinecone client behind a promise so multiple tools share one connection without import-time side effects.

**Strict tool-loop discipline.** The learning prompt caps retriever calls at 3 to prevent runaway tool loops on irrelevant matches — a small but important guardrail when agents have non-deterministic tool access.

**Persistent multi-turn memory.** `MemorySaver` checkpoints keyed by `thread_id` mean the CLI maintains full conversation state across turns, and a server frontend can isolate per-user threads trivially.

## Scripts

| Command | What it does |
|---|---|
| `bun start` | Interactive CLI (optionally takes an initial query as args) |
| `bun run ingest` | Index the default PDF into Pinecone |
| `bun run src/vector/ingest-cli.ts <path>` | Index a custom PDF |
| `bun test` | Run the test suite |

## Possible extensions

- Swap the CLI for a `Bun.serve()` HTTP/WebSocket frontend (the graph already supports per-thread state)
- Add a **Technical Support** team for environment/setup issues
- Replace `MemorySaver` with a Postgres/Redis checkpointer for production persistence
- Add LangSmith tracing for production observability
- Streaming token-by-token responses in the CLI

## License

MIT
