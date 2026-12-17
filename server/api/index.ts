import type { IncomingMessage, ServerResponse } from "node:http";

import { createApp } from "../src/app";
import { connectDatabase } from "../src/config/database";

const app = createApp();

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await connectDatabase();
  app(req, res);
}
