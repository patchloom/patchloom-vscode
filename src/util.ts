/** Overlay allowed `patchloom.env` keys onto a process env. Only `PATCHLOOM_*` keys apply. */
export function isAllowedPatchloomEnvKey(key: string): boolean {
  return key.startsWith("PATCHLOOM_");
}

export function mergePatchloomEnv(
  base: NodeJS.ProcessEnv,
  extra: Record<string, string> | undefined
): NodeJS.ProcessEnv {
  if (extra === undefined || Object.keys(extra).length === 0) {
    return base;
  }
  const allowed: Record<string, string> = {};
  for (const [key, value] of Object.entries(extra)) {
    if (isAllowedPatchloomEnvKey(key)) {
      allowed[key] = value;
    }
  }
  if (Object.keys(allowed).length === 0) {
    return base;
  }
  return { ...base, ...allowed };
}

/**
 * Workspace/folder env applies only in a trusted workspace. Untrusted
 * folders may still set user/global `patchloom.env`.
 */
export function resolvePatchloomEnvFromInspect(
  isTrusted: boolean,
  inspect: {
    globalValue?: unknown;
    workspaceValue?: unknown;
    workspaceFolderValue?: unknown;
  } | undefined,
  merged: unknown
): unknown {
  if (isTrusted) {
    return merged;
  }
  return inspect?.globalValue;
}

/** `messages` and `verbose` log command lines and exit codes. */
export function shouldLogCliCommands(trace: string): boolean {
  return trace === "messages" || trace === "verbose";
}

/** Only `verbose` dumps CLI stdout/stderr into the output channel. */
export function shouldLogCliStreams(trace: string): boolean {
  return trace === "verbose";
}

export function formatError(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  try {
    return String(error);
  } catch {
    return "[unknown error]";
  }
}

/**
 * Wall-clock limit for a Quick Action or Batch Apply process.
 * The CLI format deadline defaults to 30s and starts after the write.
 * Stay above that deadline so a hung formatter can return
 * `error_kind: format_failed` instead of being killed first.
 */
export const PATCHLOOM_CLI_TIMEOUT_MS = 45_000;

/**
 * Prefer machine-readable CLI JSON error envelopes (error_kind + error) when
 * present so agents and the UI surface kinds like guard_rejected (CLI 0.18+)
 * instead of a flattened multi-line dump. On CLI 0.27+, append suggested_op
 * when present so users can retry with doc.update / doc.delete_where.
 */
export function formatCliOutput(result: { exitCode: number; stdout: string; stderr: string }): string {
  const jsonError = extractCliJsonError(result.stdout) ?? extractCliJsonError(result.stderr);
  if (jsonError !== undefined) {
    return jsonError;
  }

  const output = `${result.stderr}\n${result.stdout}`
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join(" ");
  return output || `exit code ${result.exitCode}`;
}

const QUICK_ACTION_UPDATE_HINT =
  '(try Quick Action "Update matching structured values" or CLI `doc update`)';
const QUICK_ACTION_DELETE_WHERE_HINT =
  '(try Quick Action "Delete matching array items" or CLI `doc delete-where`)';

/**
 * A suggestion ("use doc update", "try doc.delete_where"), not the name of
 * the operation that just failed ("doc.update matched nothing").
 */
function mentionsSuggestedCommand(raw: string, commands: readonly string[]): boolean {
  const folded = raw.toLowerCase();
  return commands.some((command) =>
    folded.includes(`try ${command}`) ||
    folded.includes(`use ${command}`) ||
    folded.includes(`use: ${command}`) ||
    folded.includes(`retry with ${command}`)
  );
}

/**
 * Quick Action toast wrapper around formatCliOutput. Agents still parse the
 * CLI token from formatCliOutput; picker labels are for humans in the UI.
 * Preview does not pass --json, so also scan human stderr for suggestion
 * phrasing. The failing operation's own name is not a suggestion.
 */
export function formatQuickActionCliOutput(result: {
  exitCode: number;
  stdout: string;
  stderr: string;
}): string {
  let formatted = formatCliOutput(result)
    .replaceAll("(try doc.update)", QUICK_ACTION_UPDATE_HINT)
    .replaceAll("(try doc.delete_where)", QUICK_ACTION_DELETE_WHERE_HINT);

  const raw = `${result.stderr}\n${result.stdout}`;
  const suggestedOp = readSuggestedOp(result);
  const suggestsUpdate =
    mentionsSuggestedCommand(raw, ["doc.update", "doc update"]) ||
    suggestedOp === "doc.update" ||
    suggestedOp === "doc update";
  const suggestsDelete =
    mentionsSuggestedCommand(raw, ["doc.delete_where", "doc delete-where"]) ||
    suggestedOp === "doc.delete_where" ||
    suggestedOp === "doc delete-where";

  if (!formatted.includes(QUICK_ACTION_UPDATE_HINT) && suggestsUpdate) {
    formatted = `${formatted} ${QUICK_ACTION_UPDATE_HINT}`;
  }
  if (!formatted.includes(QUICK_ACTION_DELETE_WHERE_HINT) && suggestsDelete) {
    formatted = `${formatted} ${QUICK_ACTION_DELETE_WHERE_HINT}`;
  }
  return formatted;
}

/** CLI JSON `suggested_op`, not the name of the operation that failed. */
function readSuggestedOp(result: { stdout: string; stderr: string }): string | undefined {
  for (const stream of [result.stdout, result.stderr]) {
    const trimmed = stream.trim();
    if (!trimmed.startsWith("{")) {
      continue;
    }
    try {
      const parsed = JSON.parse(trimmed) as { suggested_op?: unknown };
      if (typeof parsed.suggested_op === "string" && parsed.suggested_op.length > 0) {
        return parsed.suggested_op;
      }
    } catch {
      // Human text that starts with "{" is not an envelope.
    }
  }
  return undefined;
}

function extractCliJsonError(stream: string): string | undefined {
  const trimmed = stream.trim();
  if (!trimmed.startsWith("{")) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(trimmed) as {
      error?: unknown;
      error_kind?: unknown;
      suggested_op?: unknown;
    };
    if (typeof parsed.error !== "string" || parsed.error.length === 0) {
      return undefined;
    }
    // CLI often prefixes "guard_rejected: …" already; avoid "kind: kind: …".
    let message: string;
    if (
      typeof parsed.error_kind === "string" &&
      parsed.error_kind.length > 0 &&
      !parsed.error.startsWith(`${parsed.error_kind}:`)
    ) {
      message = `${parsed.error_kind}: ${parsed.error}`;
    } else {
      message = parsed.error;
    }
    // CLI 0.27+: fail-closed doc navigation may hint the multi-match sibling.
    if (typeof parsed.suggested_op === "string" && parsed.suggested_op.length > 0) {
      message = `${message} (try ${parsed.suggested_op})`;
    }
    return message;
  } catch {
    return undefined;
  }
}