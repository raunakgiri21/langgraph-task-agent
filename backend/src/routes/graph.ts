import { Router } from "express";
import z from "zod";
import { resumeAgentRun, startAgentrun } from "../graph/graph";

const router = Router();

const StartSchema = z.object({
  input: z.string().min(1, "input is required").max(500, "input is too long"),
});

const ApproveSchema = z.object({
  threadId: z.string().min(1, "threadId is required"),
  approve: z.boolean(),
});

router.post("/", async (req, res) => {
  const parsed = StartSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ status: "error", error: "Error while parsing input" });
  }

  try {
    const result = await startAgentrun(parsed.data.input);
    if ("final" in result) {
      return res.json({
        status: "ok",
        data: { kind: "final", final: result.final },
      });
    }

    if ("interrupt" in result) {
      return res.json({
        status: "ok",
        data: {
          kind: "needs_approval",
          interrupt: {
            threadId: result.interrupt.threadId,
            steps: result.interrupt.steps,
            prompt: "Approve the generated plan to execute or reject to cancel",
          },
        },
      });
    }

    return res.status(500).json({ error: "Unexpected result from agent run" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Error while starting agent run" });
  }
});

router.post("/approve", async (req, res) => {
  const parsed = ApproveSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ status: "error", error: "Error while parsing input" });
  }

  try {
    const { threadId, approve } = parsed.data;
    const result = await resumeAgentRun({ threadId, approve });
    return res.json({
      status: "ok",
      data: { kind: "final", final: result },
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ error: "Error while starting agent approve run" });
  }
});


export default router;