// role -> pause the praph to ask the user/human -> Approve the step?
// true, false
// write { approved } state

import { State } from "../types";

// per run helper passed by langgraph in the node context
// interrupt({steps}) -> pauses
// gives {threadId, steps} -> send back to UI
// post api call to approve endpoint
// backend -> resume -> new command

export async function approveNode(
  state: State,
  context: any,
): Promise<Partial<State>> {
  if (state.status === "cancelled") {
    return {};
  }
  
  const steps = state.steps ?? [];
  
  if (steps.length === 0) {
    return {
      approved: true,
      message: "No steps to approve, proceeding with execution.",
    };
  }
  
  const interrupt = context?.interrupt as (
    payload: unknown,
  ) => Promise<unknown>;
  
  const decision = await interrupt({ type: "approval_request", steps });

  let approved: boolean;

  if (decision && typeof decision === "object" && "approve" in decision) {
    approved = Boolean((decision as any).approve);
  } else {
    approved = false; // Default to false if decision is not valid
  }

  return {
    approved,
  };
}
