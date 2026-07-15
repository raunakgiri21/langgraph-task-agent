# LangGraph Human-in-the-Loop Workflow

A small Node.js project demonstrating a stateful AI workflow using LangGraph and multiple LLM providers (Gemini and Grok).

YouTube demo: https://youtu.be/GLx1QLJQVg4

The agent generates a high-level plan for a user goal (for example, _"Create a 1-week Node.js interview preparation plan"_), asks for human approval, and then expands each step into detailed execution notes.

## Workflow

```text id="n1vqcy"
UI Client
├── startAgent(input)
│
└── resumeAgent(threadId, approve)

START
  ↓
Validate
  ↓
Plan (LLM)
  ↓
Approve (interrupt)
  ├── approve=true  → Execute (LLM) → Finalize
  └── approve=false → Finalize
```

## Features

- Stateful workflow built with LangGraph
- Input validation before LLM execution
- LLM-generated task planning
- Human-in-the-loop approval using `interrupt()`
- Resumable execution using `threadId`
- LLM-generated detailed notes for each approved step
- Conditional graph routing
- In-memory checkpointing with `MemorySaver`
- Supports Gemini and Grok models
- Simple Angular client for interacting with the workflow

## Example

**Input**

```text id="ctw2yc"
Create a 1-week Node.js interview preparation plan.
```

**Generated Plan**

```text id="y6c68v"
1. Revise JavaScript fundamentals
2. Learn Node.js architecture and event loop
3. Practice Express and REST APIs
4. Study databases and caching
5. Solve backend interview questions
```

**Execution**

For each approved step, the agent generates detailed notes explaining:

- What to study
- Why it is important
- How to practice it
- Recommended topics and exercises

## Tech Stack

- Node.js (express)
- TypeScript
- LangGraph
- Gemini API
- Grok API
- Zod
- MemorySaver
- Angular (client)
