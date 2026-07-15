// first node after START
// user input is correct or not

import { State } from "../types";

export async function validateNode(state: State): Promise<Partial<State>> {
  const raw = state.input?.trim() ?? "";

  if (raw.length === 0) {
    return {
      status: "cancelled",
      message: "Input is empty. Please provide a valid input.",
    };
  }

  const MAX = 300;
  const safeInput = raw.length > MAX ? raw.slice(0, MAX) + "..." : raw;

  return {
    input: safeInput,
    steps: [...(state.steps ?? []), "validate"],
  };
}
