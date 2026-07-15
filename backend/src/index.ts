import express from "express";
import cors from "cors";
import agentRouter from "./routes/graph";
import { env } from "./utils/env";

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: env.ALLOWED_ORIGIN || "http://localhost:4200",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    credentials: false,
  }),
);

app.use("/agent", agentRouter);

app.listen(env.PORT, () => {
  console.log(`Server is running on port ${env.PORT}`);
});
