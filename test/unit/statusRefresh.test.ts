import assert from "node:assert/strict";
import test from "node:test";
import { refreshAfterPatchloomInputChange } from "../../src/status/refreshAfterInputChange.js";

test("refreshAfterPatchloomInputChange clears inflight before status and MCP refresh", async () => {
  const order: string[] = [];
  await refreshAfterPatchloomInputChange(
    () => {
      order.push("clear");
    },
    async () => {
      order.push("status");
    },
    async () => {
      order.push("mcp");
    }
  );
  assert.deepEqual(order, ["clear", "status", "mcp"]);
});

test("refreshAfterPatchloomInputChange starts MCP before the status refresh settles", async () => {
  let releaseStatus = () => {};
  const statusGate = new Promise<void>((resolve) => {
    releaseStatus = resolve;
  });
  let statusSettled = false;
  let mcpStartedBeforeStatusSettled = false;
  const done = refreshAfterPatchloomInputChange(
    () => {},
    async () => {
      await statusGate;
      statusSettled = true;
    },
    async () => {
      mcpStartedBeforeStatusSettled = !statusSettled;
    }
  );
  await Promise.resolve();
  assert.equal(mcpStartedBeforeStatusSettled, true);
  releaseStatus();
  await done;
});
