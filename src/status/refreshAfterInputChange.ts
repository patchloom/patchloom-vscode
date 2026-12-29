/**
 * Drop a shared status probe and refresh surfaces that cache the CLI path.
 * Status and MCP start together so they join one `--version` probe.
 * Callers pass the concrete refresh functions so unit tests can assert order.
 */
export async function refreshAfterPatchloomInputChange(
  clearInflight: () => void,
  refreshStatus: () => Promise<void>,
  refreshMcp: () => Promise<void>
): Promise<void> {
  clearInflight();
  const status = refreshStatus();
  const mcp = refreshMcp();
  await status;
  await mcp;
}
