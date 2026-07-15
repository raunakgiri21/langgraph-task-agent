//

import { ChatGoogle } from "@langchain/google";
import z from "zod";
import { env } from "../../utils/env";
import { State } from "../types";

const NotesSchema = z.object({
  notes: z
    .array(z.string().min(1).max(500))
    .max(20, "too many notes, maximum is 10"),
});

type Notes = z.infer<typeof NotesSchema>;

function makeModel() {
  return new ChatGoogle({
    apiKey: env.GEMINI_API_KEY,
    model: env.GEMINI_MODEL,
    temperature: 0.2,
  });
}

function createHumanPrompt(steps: string[]): string {
  return [
    "Your are concise assistant",
    'Given a lsit of steps, return a JSON object {"notes": string[]}',
    "Rules:",
    "notes.length must be equals as step.length",
    "each note <=300 characters",
    "each note should be a detailed plan of executing the step",
    "Plain text, no markdown, no code block, no quotes",
    "",
    `Steps: ${JSON.stringify(steps)}`,
  ].join("\n");
}

export async function executeNode(state: State): Promise<Partial<State>> {
  if (!state?.approved) {
    return {};
  }

  const steps = state.steps ?? [];
  if (steps.length === 0) return {};

  const model = makeModel();

  const structured = model.withStructuredOutput(NotesSchema);

  const out: Notes = await structured.invoke([
    {
      role: "system",
      content: "Return only valid JSON matching the schema",
    },
    {
      role: "human",
      content: createHumanPrompt(steps),
    },
  ]);

  const count = Math.min(out.notes.length, steps.length);

  const results = Array.from({ length: count }, (_, i) => ({
    step: steps[i],
    note: out.notes[i],
  }));

  return {
    results,
    status: "done",
    message: `Executed ${results.length} step(s) successfully.`,
  };
}
