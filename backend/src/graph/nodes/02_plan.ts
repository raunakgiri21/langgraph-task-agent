import { ChatGoogle } from "@langchain/google";
import { ChatGroq } from "@langchain/groq";
import { z } from "zod";
import { env } from "../../utils/env";
import { State } from "../types";

const PlanSchema = z.object({
  steps: z
    .array(
      z
        .string()
        .min(3, "step name is required")
        .max(150, "step name is too long"),
    )
    .min(1, "at least one step is required")
    .max(10, "too many steps, maximum is 10"),
});

type Plan = z.infer<typeof PlanSchema>;

function makeModel() {
  if(env.MODEL_PROVIDER === "gemini") {
    return new ChatGoogle({
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL,
      temperature: 0.2,
    });
  }else {
    return new ChatGroq({
      apiKey: env.GROQ_API_KEY,
      model: env.GROQ_MODEL,
      temperature: 0.2,
    });
  }
}

const SYSTEM = [
  "You are a helpful assistant that takes a user input and generates a plan of steps to achieve the goal.",
  `Return only JSON that matches the schema`,
  "Keep steps concrete, actionable and beginner-friendly.",
].join("\n");

function userPrompt(input: string) {
  return [
    `User goal: ${input}`,
    "Draft a small plan with 3-5 steps",
    "- Each step is a 3-5 word plan title",
  ].join("\n");
}

function takeFirstN(arr: string[], n: number = 5): string[] {
  return Array.isArray(arr) ? arr.slice(0, Math.max(0, n)) : [];
}

export async function planNode(state: State): Promise<Partial<State>> {
  if (state.status === "cancelled") {
    return {};
  }
  const model = makeModel();

  const structured = model.withStructuredOutput(PlanSchema);

  const plan: Plan = await structured.invoke([
    { role: "system", content: SYSTEM },
    { role: "human", content: userPrompt(state.input) },
  ]);

  const steps = takeFirstN(plan.steps, 5);

  return {
    steps,
    status: "planned",
  };
}
