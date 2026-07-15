// define and compile the langgraphh flow
// startAgentRun
// resumeAgentRun

import {
  Annotation,
  Command,
  END,
  MemorySaver,
  START,
  StateGraph,
} from "@langchain/langgraph";
import { validateNode } from "./nodes/01_validate";
import { planNode } from "./nodes/02_plan";
import { approveNode } from "./nodes/03_approve";
import { executeNode } from "./nodes/04_execute";
import { finalizeNode } from "./nodes/05_finalize";
import { makeInitialState, State } from "./types";

const StateAnn = Annotation.Root({
  input: Annotation<string>,
  steps: Annotation<string[] | undefined>,
  approved: Annotation<boolean | undefined>,
  results: Annotation<Array<{ step: string; note: string }> | undefined>,
  status: Annotation<"planned" | "done" | "cancelled" | undefined>,
  message: Annotation<string | undefined>,
});

// linear path
// start -> 01_validate -> 02_plan -> 03_approve -> 04_execute -> 05_finalize -> end

const graphBuilder = new StateGraph(StateAnn)
  .addNode("validate", validateNode)
  .addNode("plan", planNode)
  .addNode("approve", approveNode)
  .addNode("execute", executeNode)
  .addNode("finalize", finalizeNode);

graphBuilder.addEdge(START, "validate");
graphBuilder.addEdge("validate", "plan");
graphBuilder.addEdge("plan", "approve");
graphBuilder.addConditionalEdges("approve", (s: typeof StateAnn.State) => {
  if (s.approved) {
    return ["execute"];
  } else {
    return ["finalize"];
  }
});
graphBuilder.addEdge("execute", "finalize");
graphBuilder.addEdge("finalize", END);

const checkPointer = new MemorySaver();
const graph = graphBuilder.compile({
  checkpointer: checkPointer,
});

function createThreadId() {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function startAgentrun(
  input: string,
): Promise<
  { interrupt: { threadId: string; steps: string[] } } | { final: State }
> {
  const threadId = createThreadId();
  const config = { configurable: { thread_id: threadId } };

  const result: any = await graph.invoke(makeInitialState(input), config);

  if (result && result.__interrupt__) {
    const first = Array.isArray(result.__interrupt__)
      ? result.__interrupt__[0]
      : result.__interrupt__;

    const steps = (first?.value?.steps as string[]) ?? [];
    return {
      interrupt: {
        threadId,
        steps,
      },
    };
  }

  return { final: result as State };
}

export async function resumeAgentRun(args: {
  threadId: string;
  approve: boolean;
}): Promise<Partial<State>> {
  const { threadId, approve } = args;
  const config = { configurable: { thread_id: threadId } };

  const state = await graph.getState(config);

  if (!state.next?.includes("approve")) {
    return {
      status: "cancelled",
      message: "Invalid threadId or thread is not awaiting approval.",
    };
  }
  const finalState = (await graph.invoke(
    new Command({ resume: { approve } }),
    config,
  )) as State;

  return finalState;
}
