#!/usr/bin/env node
import { main } from "./index.js";

main().catch((e: Error) => {
  console.error(e);
  process.exitCode = 1;
});
