import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import test from "node:test";
import {
  buildAppendQuickAction,
  buildApplyFragmentQuickAction,
  buildCreateQuickAction,
  buildInsertAfterMatchQuickAction,
  buildInsertBeforeMatchQuickAction,
  buildPrependQuickAction,
  buildDocAppendQuickAction,
  buildDocDeleteQuickAction,
  buildDocDeleteWhereQuickAction,
  buildDocEnsureQuickAction,
  buildDocGetQuickAction,
  buildDocKeysQuickAction,
  buildDocLenQuickAction,
  buildDocMergeQuickAction,
  buildDocMoveQuickAction,
  buildDocPrependQuickAction,
  buildDocSetQuickAction,
  buildDocUpdateQuickAction,
  buildMdInsertAfterHeadingQuickAction,
  buildMdInsertAfterSectionQuickAction,
  buildMdInsertBeforeHeadingQuickAction,
  buildMdReplaceSectionQuickAction,
  buildMdTableAppendQuickAction,
  buildMdUpsertBulletQuickAction,
  buildPatchApplyQuickAction,
  buildPatchMergeQuickAction,
  patchCommandMadeNoChanges,
  buildReplaceQuickAction,
  buildSearchQuickAction,
  buildTidyQuickAction,
  buildUndoQuickAction,
  contentFromScratch,
  emptyClipboardPatchMessage,
  isAllowedPreviewMiss,
  PATCHLOOM_PREVIEW_SCHEME,
  parseFilesWithoutMatchLines,
  parseSearchHitLines,
  previewBodyForId,
  newBackupSessionNames,
  previewCwd,
  previewMissMessage,
  previewWorkspaceFile,
  rememberPreviewBody,
  seedFromSelection,
  DOC_SET_SELECTOR_PROMPT,
  DOC_SET_SELECTOR_PLACEHOLDER,
  DOC_UPDATE_SELECTOR_PROMPT,
  DOC_UPDATE_SELECTOR_PLACEHOLDER,
  isMarkdownPath,
  isEnvDocumentPath,
  isStructuredDocumentPath,
  isPathInsideWorkspace,
  isRealPathInsideWorkspace,
  mkdirInsideWorkspace,
  stageExternalPatchInWorkspace,
  formatUndoFailureMessage,
  presentPatchMergeOutcome,
  filesWithoutMatchNoneMessage,
  cliResultFromExecError,
  presentSearchOutcome,
  presentUndoSuccess,
  resolveWorkspaceRelativePath,
  sameRealFilePath,
  retargetQuickAction,
  serializePatchloomArgs,
  withEndOfOptions,
  withOption,
  workspaceTargetStatMessage
} from "../../src/commands/quickActions.js";
import type { PatchloomLog } from "../../src/logging/outputChannel.js";

function fakeLog(): { log: PatchloomLog; messages: string[] } {
  const messages: string[] = [];
  return {
    messages,
    log: {
      log(message: string) { messages.push(message); },
      logCommand() {},
      logResult() {},
      show() { messages.push("SHOW"); },
      dispose() {}
    }
  };
}

test("buildReplaceQuickAction builds a replace command for one file", () => {
  const action = buildReplaceQuickAction("/workspace/demo/README.md", "old", "new");

  assert.equal(action.title, "Replace text in README.md");
  assert.deepEqual(action.targetArgIndices, [4]);
  assert.deepEqual(action.args, ["replace", "--new=new", "--", "old", "/workspace/demo/README.md"]);
});

test("buildInsertAfterMatchQuickAction builds replace --insert-after (CLI 0.16+)", () => {
  const action = buildInsertAfterMatchQuickAction("/workspace/demo/app.ts", "const x = 1;", "const y = 2;");

  assert.equal(action.title, "Insert after match in app.ts");
  assert.deepEqual(action.targetArgIndices, [4]);
  assert.deepEqual(action.args, [
    "replace", "--insert-after=const y = 2;", "--", "const x = 1;", "/workspace/demo/app.ts"
  ]);
});

test("buildInsertBeforeMatchQuickAction builds replace --insert-before (CLI 0.16+)", () => {
  const action = buildInsertBeforeMatchQuickAction("/workspace/demo/app.ts", "return true;", "// checked");

  assert.equal(action.title, "Insert before match in app.ts");
  assert.deepEqual(action.targetArgIndices, [4]);
  assert.deepEqual(action.args, [
    "replace", "--insert-before=// checked", "--", "return true;", "/workspace/demo/app.ts"
  ]);
});

test("buildApplyFragmentQuickAction builds apply-fragment --after (CLI 0.22+)", () => {
  const action = buildApplyFragmentQuickAction(
    "/workspace/demo/lib.rs",
    "after",
    "fn foo() {",
    "  let x = 1;"
  );

  assert.equal(action.title, "Apply fragment in lib.rs");
  assert.deepEqual(action.targetArgIndices, [4]);
  assert.deepEqual(action.args, [
    "apply-fragment",
    "--after=fn foo() {",
    "--fragment=  let x = 1;",
    "--",
    "/workspace/demo/lib.rs"
  ]);
});

test("buildApplyFragmentQuickAction supports --before and --old placements", () => {
  const before = buildApplyFragmentQuickAction("/ws/a.ts", "before", "return true;", "// note");
  assert.deepEqual(before.args, [
    "apply-fragment", "--before=return true;", "--fragment=// note", "--", "/ws/a.ts"
  ]);

  const replaceSpan = buildApplyFragmentQuickAction("/ws/a.ts", "old", "old_span", "new_span");
  assert.deepEqual(replaceSpan.args, [
    "apply-fragment", "--old=old_span", "--fragment=new_span", "--", "/ws/a.ts"
  ]);
});

test("retargetQuickAction preserves apply-fragment path index", () => {
  const action = buildApplyFragmentQuickAction("/workspace/demo/a.ts", "after", "anchor", "frag");
  const retargeted = retargetQuickAction(action, "/workspace/demo/b.ts");

  assert.equal(retargeted.targetPath, "/workspace/demo/b.ts");
  assert.deepEqual(retargeted.args, [
    "apply-fragment", "--after=anchor", "--fragment=frag", "--", "/workspace/demo/b.ts"
  ]);
});

test("retargetQuickAction preserves insert-after args", () => {
  const action = buildInsertAfterMatchQuickAction("/workspace/demo/a.ts", "foo", "bar");
  const retargeted = retargetQuickAction(action, "/workspace/demo/b.ts");

  assert.equal(retargeted.targetPath, "/workspace/demo/b.ts");
  assert.deepEqual(retargeted.args, [
    "replace", "--insert-after=bar", "--", "foo", "/workspace/demo/b.ts"
  ]);
});

test("buildTidyQuickAction includes selected tidy flags", () => {
  const action = buildTidyQuickAction("/workspace/demo/file.txt", [
    "ensure-final-newline",
    "trim-trailing-whitespace",
    "normalize-eol-lf"
  ]);

  assert.equal(action.title, "Tidy file.txt");
  assert.deepEqual(action.targetArgIndices, [7]);
  assert.deepEqual(action.args, [
    "tidy",
    "fix",
    "--ensure-final-newline",
    "--trim-trailing-whitespace",
    "--normalize-eol",
    "lf",
    "--",
    "/workspace/demo/file.txt"
  ]);
});

test("buildDocSetQuickAction builds a doc set command", () => {
  const action = buildDocSetQuickAction("/workspace/demo/package.json", "scripts.test", "vitest");

  assert.equal(action.title, "Set scripts.test in package.json");
  assert.deepEqual(action.targetArgIndices, [3]);
  assert.deepEqual(action.args, ["doc", "set", "--", "/workspace/demo/package.json", "scripts.test", "vitest"]);
});

test("buildDocUpdateQuickAction builds a doc update command", () => {
  const action = buildDocUpdateQuickAction("/workspace/demo/data.json", "items[*].enabled", "false");

  assert.equal(action.title, "Update items[*].enabled in data.json");
  assert.deepEqual(action.targetArgIndices, [3]);
  assert.deepEqual(action.args, [
    "doc",
    "update",
    "--",
    "/workspace/demo/data.json",
    "items[*].enabled",
    "false"
  ]);
});

test("isAllowedPreviewMiss rejects doc update exit 3", () => {
  const action = buildDocUpdateQuickAction("/workspace/demo/data.json", "items[*].enabled", "false");
  assert.equal(isAllowedPreviewMiss(action, 3), false);
});

test("isAllowedPreviewMiss allows replace exit 3", () => {
  const action = buildReplaceQuickAction("/workspace/demo/README.md", "old", "new");
  assert.equal(isAllowedPreviewMiss(action, 3), true);
});

test("isAllowedPreviewMiss rejects a missing apply-fragment or insert anchor", () => {
  const actions = [
    buildApplyFragmentQuickAction("/workspace/demo/lib.rs", "after", "missing anchor", "  let x = 2;"),
    buildInsertAfterMatchQuickAction("/workspace/demo/lib.rs", "nope", "zzz"),
    buildInsertBeforeMatchQuickAction("/workspace/demo/lib.rs", "nope", "zzz")
  ];
  for (const action of actions) {
    assert.equal(isAllowedPreviewMiss(action, 3), false);
  }
});

test("isAllowedPreviewMiss rejects doc delete-where exit 3", () => {
  const action = buildDocDeleteWhereQuickAction("/workspace/demo/data.json", "items", "name=stale");
  assert.equal(isAllowedPreviewMiss(action, 3), false);
});

test("isAllowedPreviewMiss rejects missing-key exit 3 for append, prepend, merge, and move", () => {
  const actions = [
    buildDocAppendQuickAction("/workspace/demo/data.json", "missing", "true"),
    buildDocPrependQuickAction("/workspace/demo/data.json", "missing", "true"),
    buildDocMergeQuickAction("/workspace/demo/data.json", "{\"a\":1}", "missing"),
    buildDocMoveQuickAction("/workspace/demo/data.json", "missing", "dest")
  ];
  for (const action of actions) {
    assert.equal(isAllowedPreviewMiss(action, 3), false);
  }
});

test("isAllowedPreviewMiss allows doc set exit 3", () => {
  const action = buildDocSetQuickAction("/workspace/demo/package.json", "scripts.test", "vitest");
  assert.equal(isAllowedPreviewMiss(action, 3), true);
});

test("doc set selector copy sends predicates to doc update", () => {
  assert.equal(DOC_SET_SELECTOR_PLACEHOLDER, "scripts.test");
  assert.match(DOC_SET_SELECTOR_PROMPT, /concrete path/);
  assert.match(DOC_SET_SELECTOR_PROMPT, /Update matching structured values/);
  assert.doesNotMatch(DOC_SET_SELECTOR_PROMPT, /accepts numeric compares/);
  assert.match(DOC_UPDATE_SELECTOR_PROMPT, /servers\[port>8000\]/);
  assert.match(DOC_UPDATE_SELECTOR_PLACEHOLDER, /servers\[port>8000\]/);
});

test("isAllowedPreviewMiss rejects markdown heading miss exit 3", () => {
  const actions = [
    buildMdReplaceSectionQuickAction("/workspace/demo/CHANGELOG.md", "## Missing", "x"),
    buildMdTableAppendQuickAction("/workspace/demo/CHANGELOG.md", "## Missing", "| a | b |"),
    buildMdUpsertBulletQuickAction("/workspace/demo/CHANGELOG.md", "## Missing", "x"),
    buildMdInsertAfterHeadingQuickAction("/workspace/demo/CHANGELOG.md", "## Missing", "x"),
    buildMdInsertAfterSectionQuickAction("/workspace/demo/CHANGELOG.md", "## Missing", "## FAQ"),
    buildMdInsertBeforeHeadingQuickAction("/workspace/demo/CHANGELOG.md", "## Missing", "x")
  ];
  for (const action of actions) {
    assert.equal(action.args[0], "md");
    assert.equal(isAllowedPreviewMiss(action, 3), false);
  }
});

test("isAllowedPreviewMiss rejects exit 0", () => {
  const action = buildReplaceQuickAction("/workspace/demo/README.md", "old", "new");
  assert.equal(isAllowedPreviewMiss(action, 0), false);
});

test("isAllowedPreviewMiss rejects exit 1", () => {
  const action = buildDocUpdateQuickAction("/workspace/demo/data.json", "items[*].enabled", "false");
  assert.equal(isAllowedPreviewMiss(action, 1), false);
});

test("isAllowedPreviewMiss rejects exit 8", () => {
  const action = buildReplaceQuickAction("/workspace/demo/README.md", "old", "new");
  assert.equal(isAllowedPreviewMiss(action, 8), false);
});

test("previewMissMessage explains delete-where predicate vs array path", () => {
  const action = buildDocDeleteWhereQuickAction("/workspace/demo/data.json", "items", "name=stale");
  const message = previewMissMessage(action, "data.json");
  assert.match(message, /No items matched that predicate/);
  assert.match(message, /array path/);
  assert.match(message, /key=value/);
  assert.doesNotMatch(message, /No changes to preview/);
});

test("previewMissMessage distinguishes a missing pattern from an unchanged file", () => {
  const action = buildReplaceQuickAction("/workspace/demo/README.md", "old", "new");
  assert.equal(previewMissMessage(action, "README.md", "pattern-not-found"), "Pattern not found in README.md.");
  assert.equal(previewMissMessage(action, "README.md", "unchanged"), "Command made no edit to README.md.");
  const tidy = buildTidyQuickAction("/workspace/demo/README.md", ["ensure-final-newline"]);
  assert.equal(previewMissMessage(tidy, "README.md", "pattern-not-found"), "Command made no edit to README.md.");
  const deleteWhere = buildDocDeleteWhereQuickAction("/workspace/demo/data.json", "items", "name=stale");
  assert.match(previewMissMessage(deleteWhere, "data.json", "unchanged"), /No items matched that predicate/);
});

test("retargetQuickAction swaps only the target path arguments", () => {
  const action = buildReplaceQuickAction("/workspace/demo/README.md", "/workspace/demo/README.md", "new");
  const retargeted = retargetQuickAction(action, "/tmp/preview/README.md");

  assert.deepEqual(retargeted.args, [
    "replace",
    "--new=new",
    "--",
    "/workspace/demo/README.md",
    "/tmp/preview/README.md"
  ]);
});

test("serializePatchloomArgs writes flags from booleans, not from scanning args", () => {
  assert.deepEqual(
    serializePatchloomArgs({ args: ["replace", "--new", "new", "--", "old", "README.md"], apply: true }),
    ["replace", "--new", "new", "--apply", "--", "old", "README.md"]
  );
  assert.deepEqual(
    serializePatchloomArgs({ args: ["replace", "--new", "new", "--", "old", "f.txt"], contain: true }),
    ["--contain", "replace", "--new", "new", "--", "old", "f.txt"]
  );
  assert.deepEqual(
    serializePatchloomArgs({ args: ["batch"], apply: true, contain: true }),
    ["--contain", "batch", "--apply"]
  );
});

test("buildReplaceQuickAction keeps --apply as OLD after end-of-options", () => {
  const action = buildReplaceQuickAction("/workspace/demo/flags.md", "--apply", "X");
  assert.deepEqual(action.args, ["replace", "--new=X", "--", "--apply", "/workspace/demo/flags.md"]);
  assert.deepEqual(
    serializePatchloomArgs({ args: action.args, apply: true, contain: true }),
    ["--contain", "replace", "--new=X", "--apply", "--", "--apply", "/workspace/demo/flags.md"]
  );
});

test("serializePatchloomArgs puts --apply before -- so dash operands stay operands", () => {
  assert.deepEqual(
    serializePatchloomArgs({
      args: withEndOfOptions(["replace", withOption("--new", "X")], ["--apply", "f.txt"]),
      apply: true,
      contain: true
    }),
    ["--contain", "replace", "--new=X", "--apply", "--", "--apply", "f.txt"]
  );
});

test("builders pass dash-looking option values as --flag=value", () => {
  const created = buildCreateQuickAction("/workspace/demo/f.txt", "--");
  assert.deepEqual(created.args, ["create", "--content=--", "--", "/workspace/demo/f.txt"]);
  assert.deepEqual(
    serializePatchloomArgs({ args: created.args, apply: true, contain: true }),
    ["--contain", "create", "--content=--", "--apply", "--", "/workspace/demo/f.txt"]
  );

  const replaced = buildReplaceQuickAction("/workspace/demo/f.txt", "hello", "-n");
  assert.deepEqual(replaced.args, ["replace", "--new=-n", "--", "hello", "/workspace/demo/f.txt"]);

  const applyNamed = buildReplaceQuickAction("/workspace/demo/f.txt", "hello", "--apply");
  assert.deepEqual(applyNamed.args, ["replace", "--new=--apply", "--", "hello", "/workspace/demo/f.txt"]);
});

test("buildPrependQuickAction builds a file prepend command", () => {
  const action = buildPrependQuickAction("/workspace/demo/src/main.ts", "// copyright\n");
  assert.equal(action.title, "Prepend to main.ts");
  assert.deepEqual(action.args, [
    "prepend",
    "--content=// copyright\n",
    "--",
    "/workspace/demo/src/main.ts"
  ]);
  assert.deepEqual(action.targetArgIndices, [3]);
});

test("isStructuredDocumentPath recognizes supported structured formats", () => {
  assert.equal(isStructuredDocumentPath("package.json"), true);
  assert.equal(isStructuredDocumentPath("tsconfig.jsonc"), true);
  assert.equal(isStructuredDocumentPath("config.yaml"), true);
  assert.equal(isStructuredDocumentPath("config.yml"), true);
  assert.equal(isStructuredDocumentPath("Cargo.toml"), true);
  assert.equal(isStructuredDocumentPath("app.ini"), true);
  assert.equal(isStructuredDocumentPath("app.properties"), true);
  assert.equal(isStructuredDocumentPath("README.md"), false);
});

test("isStructuredDocumentPath handles uppercase extensions", () => {
  assert.equal(isStructuredDocumentPath("data.JSON"), true);
  assert.equal(isStructuredDocumentPath("tsconfig.JSONC"), true);
  assert.equal(isStructuredDocumentPath("config.YAML"), true);
  assert.equal(isStructuredDocumentPath("config.YML"), true);
  assert.equal(isStructuredDocumentPath("settings.TOML"), true);
  assert.equal(isStructuredDocumentPath("APP.INI"), true);
  assert.equal(isStructuredDocumentPath("app.PROPERTIES"), true);
  assert.equal(isStructuredDocumentPath("README.MD"), false);
});

test("isStructuredDocumentPath rejects files without extensions", () => {
  assert.equal(isStructuredDocumentPath("Makefile"), false);
  assert.equal(isStructuredDocumentPath(""), false);
  assert.equal(isStructuredDocumentPath("file."), false);
});

test("isStructuredDocumentPath rejects extension-only dotfiles", () => {
  assert.equal(isStructuredDocumentPath(".json"), false);
  assert.equal(isStructuredDocumentPath(".yaml"), false);
  assert.equal(isStructuredDocumentPath(".jsonc"), false);
});

test("isStructuredDocumentPath accepts .env and .env.* (CLI 0.35+)", () => {
  assert.equal(isStructuredDocumentPath(".env"), true);
  assert.equal(isStructuredDocumentPath(".env.local"), true);
  assert.equal(isStructuredDocumentPath(".env.production"), true);
  assert.equal(isStructuredDocumentPath(path.join("config", ".env")), true);
  assert.equal(isEnvDocumentPath(".envrc"), false);
  assert.equal(isStructuredDocumentPath(".envrc"), false);
  assert.equal(isStructuredDocumentPath("foo.env"), false);
});

test("buildTidyQuickAction with a single fix omits unselected flags", () => {
  const action = buildTidyQuickAction("/workspace/demo/file.txt", ["normalize-eol-lf"]);

  assert.deepEqual(action.args, [
    "tidy",
    "fix",
    "--normalize-eol",
    "lf",
    "--",
    "/workspace/demo/file.txt"
  ]);
});

test("buildSearchQuickAction builds a search command without glob", () => {
  const action = buildSearchQuickAction("/workspace/demo", "TODO");

  assert.equal(action.title, 'Search for "TODO"');
  assert.deepEqual(action.args, ["search", "--", "TODO", "/workspace/demo"]);
  assert.deepEqual(action.targetArgIndices, [3]);
});

test("buildSearchQuickAction includes glob when provided", () => {
  const action = buildSearchQuickAction("/workspace/demo", "TODO", "*.ts");

  assert.equal(action.title, 'Search for "TODO"');
  assert.deepEqual(action.args, ["search", "--glob=*.ts", "--", "TODO", "/workspace/demo"]);
  assert.deepEqual(action.targetArgIndices, [4]);
});

test("buildSearchQuickAction includes --files-without-match (CLI 0.29+)", () => {
  const action = buildSearchQuickAction("/workspace/demo", "TODO", undefined, {
    filesWithoutMatch: true
  });

  assert.equal(action.title, 'Search files without "TODO"');
  assert.deepEqual(action.args, ["search", "--files-without-match", "--", "TODO", "/workspace/demo"]);
  assert.deepEqual(action.targetArgIndices, [4]);
});

test("buildSearchQuickAction combines --files-without-match with glob", () => {
  const action = buildSearchQuickAction("/workspace/demo", "TODO", "*.ts", {
    filesWithoutMatch: true
  });

  assert.equal(action.title, 'Search files without "TODO"');
  assert.deepEqual(action.args, [
    "search", "--files-without-match", "--glob=*.ts", "--", "TODO", "/workspace/demo"
  ]);
  assert.deepEqual(action.targetArgIndices, [5]);
});

test("buildCreateQuickAction builds a create command with content and apply", () => {
  const action = buildCreateQuickAction("/workspace/demo/src/newfile.ts", "hello");

  assert.equal(action.title, "Create newfile.ts");
  assert.deepEqual(action.args, [
    "create",
    "--content=hello",
    "--",
    "/workspace/demo/src/newfile.ts"
  ]);
  assert.equal(action.apply, true);
  assert.deepEqual(action.targetArgIndices, [3]);
});

test("buildCreateQuickAction allows empty content", () => {
  const action = buildCreateQuickAction("/workspace/demo/empty.txt");
  assert.deepEqual(action.args, [
    "create",
    "--content=",
    "--",
    "/workspace/demo/empty.txt"
  ]);
  assert.equal(action.apply, true);
});

test("buildSearchQuickAction preserves spaces in pattern as a single arg", () => {
  const action = buildSearchQuickAction("/workspace/demo", "hello world");

  assert.deepEqual(action.args, ["search", "--", "hello world", "/workspace/demo"]);
});

test("buildDocGetQuickAction builds a doc get command", () => {
  const action = buildDocGetQuickAction("/workspace/demo/package.json", "scripts.test");

  assert.equal(action.title, "Get scripts.test from package.json");
  assert.deepEqual(action.args, ["doc", "get", "--", "/workspace/demo/package.json", "scripts.test"]);
  assert.deepEqual(action.targetArgIndices, [3]);
});

test("buildDocKeysQuickAction builds a doc keys command", () => {
  const action = buildDocKeysQuickAction("/workspace/demo/package.json", ".");

  assert.equal(action.title, "Keys at . in package.json");
  assert.deepEqual(action.args, ["doc", "keys", "--", "/workspace/demo/package.json", "."]);
  assert.deepEqual(action.targetArgIndices, [3]);
});

test("buildDocLenQuickAction builds a doc len command", () => {
  const action = buildDocLenQuickAction("/workspace/demo/data.json", "items");

  assert.equal(action.title, "Length of items in data.json");
  assert.deepEqual(action.args, ["doc", "len", "--", "/workspace/demo/data.json", "items"]);
  assert.deepEqual(action.targetArgIndices, [3]);
});

// --- #33: resolveWorkspaceRelativePath path containment ---

test("resolveWorkspaceRelativePath accepts path inside workspace", () => {
  const rel = resolveWorkspaceRelativePath("/workspace/demo", "/workspace/demo/src/file.ts");
  assert.equal(rel, "src/file.ts");
});

test("resolveWorkspaceRelativePath accepts nested subdirectory", () => {
  const rel = resolveWorkspaceRelativePath("/workspace/demo", "/workspace/demo/a/b/c/d.txt");
  assert.equal(rel, "a/b/c/d.txt");
});

test("isPathInsideWorkspace is true only for paths under the workspace", () => {
  assert.equal(isPathInsideWorkspace("/workspace/demo", "/workspace/demo/changes.patch"), true);
  assert.equal(isPathInsideWorkspace("/workspace/demo", "/tmp/outside.patch"), false);
  assert.equal(isPathInsideWorkspace("/workspace/demo", "/workspace/demo/..changes.patch"), true);
  assert.equal(isPathInsideWorkspace("/workspace/demo", "/workspace/other/fix.patch"), false);
  assert.equal(isPathInsideWorkspace("/workspace/demo", "/workspace/demo-evil/file.txt"), false);
});

test("mkdirInsideWorkspace refuses a scratch dir reached through an outside symlink", async (t) => {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-scratch-"));
  const outside = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-scratch-out-"));
  const link = path.join(workspace, ".patchloom");
  const scratch = path.join(link, "qa-patch-test");
  try {
    try {
      await fs.symlink(outside, link, "dir");
    } catch {
      t.skip("fs.symlink is not available on this platform");
      return;
    }
    await assert.rejects(
      () => mkdirInsideWorkspace(workspace, scratch),
      { message: "File path must stay inside the current workspace folder. Use a path under this folder (for example src/app.ts), or open the folder that owns the file." }
    );
    await assert.rejects(fs.access(path.join(outside, "qa-patch-test")));
  } finally {
    await fs.rm(workspace, { recursive: true, force: true });
    await fs.rm(outside, { recursive: true, force: true });
  }
});

test("isPathInsideWorkspace accepts a file when the workspace is the drive root", () => {
  const root = path.parse(process.cwd()).root;
  assert.equal(isPathInsideWorkspace(root, path.join(root, "src", "app.ts")), true);
  assert.equal(isPathInsideWorkspace(root, root), true);
  if (process.platform === "win32") {
    const otherDrive = root.toLowerCase().startsWith("c:") ? "D:\\outside.txt" : "C:\\outside.txt";
    assert.equal(isPathInsideWorkspace(root, otherDrive), false);
  }
});

test("resolveWorkspaceRelativePath allows a filename that starts with ..", () => {
  const rel = resolveWorkspaceRelativePath("/workspace/demo", "/workspace/demo/..changes.patch");
  assert.equal(rel, "..changes.patch");
});

test("resolveWorkspaceRelativePath rejects traversal with ..", () => {
  assert.throws(
    () => resolveWorkspaceRelativePath("/workspace/demo", "/workspace/demo/../../etc/passwd"),
    { message: "File path must stay inside the current workspace folder. Use a path under this folder (for example src/app.ts), or open the folder that owns the file." }
  );
});

test("resolveWorkspaceRelativePath rejects absolute path outside workspace", () => {
  assert.throws(
    () => resolveWorkspaceRelativePath("/workspace/demo", "/tmp/evil.txt"),
    { message: "File path must stay inside the current workspace folder. Use a path under this folder (for example src/app.ts), or open the folder that owns the file." }
  );
});

test("resolveWorkspaceRelativePath rejects workspace root itself", () => {
  assert.throws(
    () => resolveWorkspaceRelativePath("/workspace/demo", "/workspace/demo"),
    { message: "File path must stay inside the current workspace folder. Use a path under this folder (for example src/app.ts), or open the folder that owns the file." }
  );
});

test("resolveWorkspaceRelativePath accepts the real path of a symlinked workspace", async (t) => {
  const realRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-rel-"));
  const linkRoot = `${realRoot}-link`;
  const outside = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-rel-out-"));
  try {
    await fs.writeFile(path.join(realRoot, "a.ts"), "x");
    try {
      await fs.symlink(realRoot, linkRoot, "dir");
    } catch {
      t.skip("fs.symlink is not available on this platform");
      return;
    }

    assert.equal(resolveWorkspaceRelativePath(linkRoot, path.join(realRoot, "a.ts")), "a.ts");
    assert.equal(resolveWorkspaceRelativePath(realRoot, path.join(linkRoot, "a.ts")), "a.ts");
    assert.equal(
      resolveWorkspaceRelativePath(linkRoot, path.join(realRoot, "src", "new.ts")),
      "src/new.ts"
    );
    assert.throws(
      () => resolveWorkspaceRelativePath(linkRoot, path.join(outside, "x.ts")),
      /must stay inside the current workspace folder/
    );
  } finally {
    await fs.rm(realRoot, { recursive: true, force: true });
    await fs.rm(linkRoot, { force: true });
    await fs.rm(outside, { recursive: true, force: true });
  }
});

// --- #32: edge-case builder tests ---

test("buildSearchQuickAction with empty pattern produces valid args", () => {
  const action = buildSearchQuickAction("/workspace/demo", "");
  assert.deepEqual(action.args, ["search", "--", "", "/workspace/demo"]);
});

test("buildSearchQuickAction with regex special characters", () => {
  const action = buildSearchQuickAction("/workspace/demo", "foo.*bar\\(baz\\)");
  assert.deepEqual(action.args, ["search", "--", "foo.*bar\\(baz\\)", "/workspace/demo"]);
});

test("buildCreateQuickAction with spaces in path", () => {
  const action = buildCreateQuickAction("/workspace/my project/src/new file.ts", "x");
  assert.equal(action.title, "Create new file.ts");
  assert.deepEqual(action.args, [
    "create",
    "--content=x",
    "--",
    "/workspace/my project/src/new file.ts"
  ]);
  assert.equal(action.apply, true);
});

test("buildDocGetQuickAction with deeply nested selector", () => {
  const action = buildDocGetQuickAction("/workspace/demo/config.yaml", "a.b.c.d.e");
  assert.equal(action.title, "Get a.b.c.d.e from config.yaml");
  assert.deepEqual(action.args, ["doc", "get", "--", "/workspace/demo/config.yaml", "a.b.c.d.e"]);
});

test("buildCreateQuickAction with unicode filename", () => {
  const action = buildCreateQuickAction("/workspace/demo/docs/日本語.md", "# title");
  assert.equal(action.title, "Create 日本語.md");
  assert.deepEqual(action.args, [
    "create",
    "--content=# title",
    "--",
    "/workspace/demo/docs/日本語.md"
  ]);
  assert.equal(action.apply, true);
});

test("buildSearchQuickAction with unicode pattern", () => {
  const action = buildSearchQuickAction("/workspace/demo", "café");
  assert.deepEqual(action.args, ["search", "--", "café", "/workspace/demo"]);
});

// --- #115: doc mutation Quick Actions ---

test("buildDocDeleteQuickAction builds a doc delete command", () => {
  const action = buildDocDeleteQuickAction("/workspace/demo/config.yaml", "deprecated.key");

  assert.equal(action.title, "Delete deprecated.key from config.yaml");
  assert.deepEqual(action.targetArgIndices, [3]);
  assert.deepEqual(action.args, ["doc", "delete", "--", "/workspace/demo/config.yaml", "deprecated.key"]);
});

test("buildDocDeleteWhereQuickAction builds a doc delete-where command", () => {
  const action = buildDocDeleteWhereQuickAction("/workspace/demo/data.json", "items", "name=stale");

  assert.equal(action.title, "Delete where name=stale from items in data.json");
  assert.deepEqual(action.targetArgIndices, [4]);
  assert.deepEqual(action.args, [
    "doc",
    "delete-where",
    "--predicate=name=stale",
    "--",
    "/workspace/demo/data.json",
    "items"
  ]);
});

test("buildDocMergeQuickAction builds a doc merge command", () => {
  const action = buildDocMergeQuickAction("/workspace/demo/package.json", '{"debug": true}');

  assert.equal(action.title, "Merge into package.json");
  assert.deepEqual(action.targetArgIndices, [4]);
  assert.deepEqual(action.args, ["doc", "merge", "--value={\"debug\": true}", "--", "/workspace/demo/package.json"]);
});

test("buildDocMergeQuickAction includes --selector for multi-doc merge (CLI 0.16+)", () => {
  const action = buildDocMergeQuickAction(
    "/workspace/demo/multi.yaml",
    '{"debug": true}',
    "0"
  );

  assert.equal(action.title, "Merge into 0 in multi.yaml");
  assert.deepEqual(action.targetArgIndices, [5]);
  assert.deepEqual(action.args, [
    "doc", "merge",
    "--selector=0",
    "--value={\"debug\": true}",
    "--", "/workspace/demo/multi.yaml"
  ]);
});

test("buildDocMergeQuickAction omits --selector when selector is blank", () => {
  const action = buildDocMergeQuickAction("/workspace/demo/config.toml", '{"x": 1}', "  ");

  assert.equal(action.title, "Merge into config.toml");
  assert.deepEqual(action.args, [
    "doc", "merge",
    "--value={\"x\": 1}",
    "--", "/workspace/demo/config.toml"
  ]);
  assert.ok(!action.args.includes("--selector"));
});

test("retargetQuickAction preserves doc merge selector flags", () => {
  const action = buildDocMergeQuickAction("/workspace/demo/a.yaml", '{"k": true}', "[0]");
  const retargeted = retargetQuickAction(action, "/workspace/demo/b.yaml");

  assert.equal(retargeted.targetPath, "/workspace/demo/b.yaml");
  assert.deepEqual(retargeted.args, [
    "doc", "merge",
    "--selector=[0]",
    "--value={\"k\": true}",
    "--", "/workspace/demo/b.yaml"
  ]);
});

test("buildDocAppendQuickAction builds a doc append command", () => {
  const action = buildDocAppendQuickAction("/workspace/demo/config.yaml", "tags", '"v2"');

  assert.equal(action.title, "Append to tags in config.yaml");
  assert.deepEqual(action.targetArgIndices, [3]);
  assert.deepEqual(action.args, ["doc", "append", "--", "/workspace/demo/config.yaml", "tags", '"v2"']);
});

// --- #114: markdown Quick Actions ---

test("buildMdTableAppendQuickAction builds a md table-append command", () => {
  const action = buildMdTableAppendQuickAction("/workspace/demo/README.md", "## API", "| /users | List users |");

  assert.equal(action.title, 'Append table row under "## API" in README.md');
  assert.deepEqual(action.targetArgIndices, [5]);
  assert.deepEqual(action.args, [
    "md", "table-append",
    "--heading=## API",
    "--row=| /users | List users |",
    "--", "/workspace/demo/README.md"
  ]);
});

test("buildMdUpsertBulletQuickAction builds a md upsert-bullet command", () => {
  const action = buildMdUpsertBulletQuickAction("/workspace/demo/AGENTS.md", "## Rules", "Run make check");

  assert.equal(action.title, 'Upsert bullet under "## Rules" in AGENTS.md');
  assert.deepEqual(action.targetArgIndices, [5]);
  assert.deepEqual(action.args, [
    "md", "upsert-bullet",
    "--heading=## Rules",
    "--bullet=Run make check",
    "--", "/workspace/demo/AGENTS.md"
  ]);
});

test("buildMdReplaceSectionQuickAction builds a md replace-section command", () => {
  const action = buildMdReplaceSectionQuickAction("/workspace/demo/CHANGELOG.md", "## Unreleased", "- New feature");

  assert.equal(action.title, 'Replace "## Unreleased" in CHANGELOG.md');
  assert.deepEqual(action.targetArgIndices, [5]);
  assert.deepEqual(action.args, [
    "md", "replace-section",
    "--heading=## Unreleased",
    "--content=- New feature",
    "--", "/workspace/demo/CHANGELOG.md"
  ]);
});

// --- #116: undo Quick Action ---

test("buildUndoQuickAction builds an undo command", () => {
  const action = buildUndoQuickAction("/workspace/demo");

  assert.equal(action.title, "Undo last patchloom change");
  assert.equal(action.targetPath, "/workspace/demo");
  assert.deepEqual(action.targetArgIndices, []);
  assert.deepEqual(action.args, ["undo"]);
  assert.equal(action.apply, true);
});

// --- #120: remaining Quick Actions ---

test("buildDocPrependQuickAction builds a doc prepend command", () => {
  const action = buildDocPrependQuickAction("/workspace/demo/config.yaml", "tags", '"priority"');

  assert.equal(action.title, "Prepend to tags in config.yaml");
  assert.deepEqual(action.targetArgIndices, [3]);
  assert.deepEqual(action.args, ["doc", "prepend", "--", "/workspace/demo/config.yaml", "tags", '"priority"']);
});

test("buildDocEnsureQuickAction builds a doc ensure command", () => {
  const action = buildDocEnsureQuickAction("/workspace/demo/package.json", "scripts.test", "vitest");

  assert.equal(action.title, "Ensure scripts.test in package.json");
  assert.deepEqual(action.targetArgIndices, [3]);
  assert.deepEqual(action.args, ["doc", "ensure", "--", "/workspace/demo/package.json", "scripts.test", "vitest"]);
});

test("buildDocMoveQuickAction builds a doc move command", () => {
  const action = buildDocMoveQuickAction("/workspace/demo/config.yaml", "old.key", "new.key");

  assert.equal(action.title, "Move old.key to new.key in config.yaml");
  assert.deepEqual(action.targetArgIndices, [3]);
  assert.deepEqual(action.args, ["doc", "move", "--", "/workspace/demo/config.yaml", "old.key", "new.key"]);
});

test("buildMdInsertAfterHeadingQuickAction builds a md insert-after-heading command", () => {
  const action = buildMdInsertAfterHeadingQuickAction("/workspace/demo/README.md", "## Installation", "Run npm install");

  assert.equal(action.title, 'Insert after "## Installation" in README.md');
  assert.deepEqual(action.targetArgIndices, [5]);
  assert.deepEqual(action.args, [
    "md", "insert-after-heading",
    "--heading=## Installation",
    "--content=Run npm install",
    "--", "/workspace/demo/README.md"
  ]);
});

test("buildMdInsertAfterSectionQuickAction builds a md insert-after-section command", () => {
  const action = buildMdInsertAfterSectionQuickAction(
    "/workspace/demo/README.md",
    "## Config",
    "## FAQ\n\nCommon questions."
  );

  assert.equal(action.title, 'Insert after section "## Config" in README.md');
  assert.deepEqual(action.targetArgIndices, [5]);
  assert.deepEqual(action.args, [
    "md", "insert-after-section",
    "--heading=## Config",
    "--content=## FAQ\n\nCommon questions.",
    "--", "/workspace/demo/README.md"
  ]);
});

test("buildMdInsertBeforeHeadingQuickAction builds a md insert-before-heading command", () => {
  const action = buildMdInsertBeforeHeadingQuickAction("/workspace/demo/CHANGELOG.md", "## v1.0.0", "## v1.1.0\n\n- New feature");

  assert.equal(action.title, 'Insert before "## v1.0.0" in CHANGELOG.md');
  assert.deepEqual(action.targetArgIndices, [5]);
  assert.deepEqual(action.args, [
    "md", "insert-before-heading",
    "--heading=## v1.0.0",
    "--content=## v1.1.0\n\n- New feature",
    "--", "/workspace/demo/CHANGELOG.md"
  ]);
});

test("retargetQuickAction works with doc move command", () => {
  const action = buildDocMoveQuickAction("/workspace/demo/config.yaml", "old", "new");
  const retargeted = retargetQuickAction(action, "/tmp/preview/config.yaml");

  assert.equal(retargeted.args[3], "/tmp/preview/config.yaml");
  assert.equal(retargeted.args[0], "doc");
  assert.equal(retargeted.args[1], "move");
});

test("retargetQuickAction works with md insert-after-heading command", () => {
  const action = buildMdInsertAfterHeadingQuickAction("/workspace/demo/README.md", "## Usage", "text");
  const retargeted = retargetQuickAction(action, "/tmp/preview/README.md");

  assert.equal(retargeted.args[retargeted.args.length - 1], "/tmp/preview/README.md");
  assert.equal(retargeted.args[0], "md");
  assert.equal(retargeted.args[1], "insert-after-heading");
});

// --- isMarkdownPath ---

test("isMarkdownPath recognizes markdown extensions", () => {
  assert.equal(isMarkdownPath("README.md"), true);
  assert.equal(isMarkdownPath("docs/guide.markdown"), true);
  assert.equal(isMarkdownPath("blog/post.mdx"), true);
  assert.equal(isMarkdownPath("config.yaml"), false);
  assert.equal(isMarkdownPath("src/main.ts"), false);
});

test("isMarkdownPath handles uppercase extensions", () => {
  assert.equal(isMarkdownPath("README.MD"), true);
  assert.equal(isMarkdownPath("GUIDE.MARKDOWN"), true);
});

test("retargetQuickAction works with md commands", () => {
  const action = buildMdTableAppendQuickAction("/workspace/demo/README.md", "## API", "| col |");
  const retargeted = retargetQuickAction(action, "/tmp/preview/README.md");

  assert.equal(retargeted.args[retargeted.args.length - 1], "/tmp/preview/README.md");
  assert.equal(retargeted.args[0], "md");
  assert.equal(retargeted.args[1], "table-append");
});

// --- patch apply Quick Action (CLI 0.30+) ---

test("buildPatchApplyQuickAction builds a patch apply command", () => {
  const action = buildPatchApplyQuickAction("/workspace/demo/changes.patch");

  assert.equal(action.title, "Apply patch changes.patch");
  assert.deepEqual(action.targetArgIndices, [4]);
  assert.deepEqual(action.args, ["patch", "apply", "--json", "--", "/workspace/demo/changes.patch"]);
  assert.equal(action.apply, true);
});

test("retargetQuickAction works with patch apply command", () => {
  const action = buildPatchApplyQuickAction("/workspace/demo/fix.patch");
  const retargeted = retargetQuickAction(action, "/tmp/preview/fix.patch");

  assert.equal(retargeted.args[4], "/tmp/preview/fix.patch");
  assert.equal(retargeted.args[0], "patch");
  assert.equal(retargeted.args[1], "apply");
  assert.equal(retargeted.apply, true);
});

// --- patch merge Quick Action (v0.2.0+) ---

test("buildPatchMergeQuickAction builds a patch merge command", () => {
  const action = buildPatchMergeQuickAction("/workspace/demo/changes.patch", false);

  assert.equal(action.title, "Merge patch changes.patch");
  assert.deepEqual(action.targetArgIndices, [4]);
  assert.deepEqual(action.args, ["patch", "merge", "--json", "--", "/workspace/demo/changes.patch"]);
  assert.equal(action.apply, true);
});

test("buildPatchMergeQuickAction includes allow-conflicts flag when enabled", () => {
  const action = buildPatchMergeQuickAction("/workspace/demo/stale.diff", true);

  assert.equal(action.title, "Merge patch stale.diff");
  assert.deepEqual(action.targetArgIndices, [5]);
  assert.deepEqual(action.args, ["patch", "merge", "--allow-conflicts", "--json", "--", "/workspace/demo/stale.diff"]);
  assert.equal(action.apply, true);
});

test("retargetQuickAction works with patch merge command", () => {
  const action = buildPatchMergeQuickAction("/workspace/demo/fix.patch", false);
  const retargeted = retargetQuickAction(action, "/tmp/preview/fix.patch");

  assert.equal(retargeted.args[4], "/tmp/preview/fix.patch");
  assert.equal(retargeted.args[0], "patch");
  assert.equal(retargeted.args[1], "merge");
});

test("patchCommandMadeNoChanges is true when patch JSON says applied false", () => {
  const stdout = JSON.stringify({ ok: true, files: [], applied: false });
  assert.equal(patchCommandMadeNoChanges(stdout), true);
});

test("patchCommandMadeNoChanges is false when the patch applied", () => {
  const stdout = JSON.stringify({
    ok: true,
    files: [{ path: "a.txt", status: "applied" }],
    applied: true
  });
  assert.equal(patchCommandMadeNoChanges(stdout), false);
  assert.equal(patchCommandMadeNoChanges("applied a.txt\n"), false);
});

// --- append Quick Action (reflecting patchloom 0.4.0+) ---

test("buildAppendQuickAction builds an append command", () => {
  const action = buildAppendQuickAction("/workspace/demo/log.txt", "new log entry");

  assert.equal(action.title, "Append to log.txt");
  assert.deepEqual(action.targetArgIndices, [3]);
  assert.deepEqual(action.args, ["append", "--content=new log entry", "--", "/workspace/demo/log.txt"]);
});

// --- result presenters (search / patch-merge / undo) ---

test("presentSearchOutcome exit 0 writes streams + show, returns hits", () => {
  const { log, messages } = fakeLog();
  const kind = presentSearchOutcome(log, {
    exitCode: 0,
    stdout: "file.ts:1:hit",
    stderr: "note"
  });
  assert.equal(kind, "hits");
  assert.deepEqual(messages, ["file.ts:1:hit", "note", "SHOW"]);
});

test("cliResultFromExecError keeps CLI stderr when Node times out with code null", () => {
  const error = Object.assign(new Error("Command failed: patchloom tidy fix\n"), {
    code: null,
    signal: "SIGTERM",
    killed: true,
    stdout: "",
    stderr: "format_failed: timed out after 30s\n"
  });
  const result = cliResultFromExecError(error);
  assert.equal(result.exitCode, 1);
  assert.equal(result.stderr, "format_failed: timed out after 30s\n");
  assert.equal(result.stdout, "");
});

test("cliResultFromExecError keeps a numeric CLI exit code", () => {
  const error = Object.assign(new Error("Command failed: patchloom\n"), {
    code: 3,
    stdout: "",
    stderr: "no matches\n"
  });
  const result = cliResultFromExecError(error);
  assert.equal(result.exitCode, 3);
  assert.equal(result.stderr, "no matches\n");
});

test("filesWithoutMatchNoneMessage does not claim every file contains the pattern", () => {
  assert.equal(filesWithoutMatchNoneMessage("TODO"), 'No files without matches for "TODO".');
});

test("presentSearchOutcome exit 3 writes nothing, returns none", () => {
  const { log, messages } = fakeLog();
  const kind = presentSearchOutcome(log, {
    exitCode: 3,
    stdout: "should-not-write",
    stderr: "also-not"
  });
  assert.equal(kind, "none");
  assert.deepEqual(messages, []);
});

test("presentSearchOutcome exit 2 writes streams + show, returns error", () => {
  const { log, messages } = fakeLog();
  const kind = presentSearchOutcome(log, {
    exitCode: 2,
    stdout: "out",
    stderr: "err"
  });
  assert.equal(kind, "error");
  assert.deepEqual(messages, ["out", "err", "SHOW"]);
});

test("presentPatchMergeOutcome exit 8 writes streams + show, returns conflicts", () => {
  const { log, messages } = fakeLog();
  const kind = presentPatchMergeOutcome(log, {
    exitCode: 8,
    stdout: "<<<<<<< HEAD",
    stderr: "unresolved conflicts"
  });
  assert.equal(kind, "conflicts");
  assert.deepEqual(messages, ["<<<<<<< HEAD", "unresolved conflicts", "SHOW"]);
});

test("presentPatchMergeOutcome exit 0 writes streams + show, returns ok", () => {
  const { log, messages } = fakeLog();
  const kind = presentPatchMergeOutcome(log, {
    exitCode: 0,
    stdout: "merged 2 hunks",
    stderr: ""
  });
  assert.equal(kind, "ok");
  assert.deepEqual(messages, ["merged 2 hunks", "SHOW"]);
});

test("presentPatchMergeOutcome exit 2 stays an error so an applied merge is not treated as success", () => {
  const { log, messages } = fakeLog();
  const kind = presentPatchMergeOutcome(log, {
    exitCode: 2,
    stdout: '{"ok":true,"applied":false}',
    stderr: ""
  });
  assert.equal(kind, "error");
  assert.deepEqual(messages, ['{"ok":true,"applied":false}', "SHOW"]);
});

test("presentPatchMergeOutcome exit 1 writes streams + show, returns error", () => {
  const { log, messages } = fakeLog();
  const kind = presentPatchMergeOutcome(log, {
    exitCode: 1,
    stdout: "out",
    stderr: "failed"
  });
  assert.equal(kind, "error");
  assert.deepEqual(messages, ["out", "failed", "SHOW"]);
});

test("presentUndoSuccess writes streams + show", () => {
  const { log, messages } = fakeLog();
  presentUndoSuccess(log, {
    stdout: "restored a.ts",
    stderr: "info"
  });
  assert.deepEqual(messages, ["restored a.ts", "info", "SHOW"]);
});

test("formatUndoFailureMessage uses no-backup copy when stderr mentions no backup", () => {
  assert.equal(
    formatUndoFailureMessage({
      exitCode: 1,
      stdout: "",
      stderr: "error: no backup found for workspace"
    }),
    "No patchloom backup to undo."
  );
});

test("formatUndoFailureMessage prefixes other failures with Patchloom undo failed", () => {
  assert.equal(
    formatUndoFailureMessage({
      exitCode: 2,
      stdout: "",
      stderr: "permission denied"
    }),
    "Patchloom undo failed: permission denied"
  );
});

test("sameRealFilePath matches files across a symlinked workspace root", async (t) => {
  const realRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-same-"));
  const linkRoot = `${realRoot}-link`;
  try {
    const filePath = path.join(realRoot, "a.ts");
    await fs.writeFile(filePath, "x");
    const otherPath = path.join(realRoot, "b.ts");
    await fs.writeFile(otherPath, "y");
    try {
      await fs.symlink(realRoot, linkRoot, "dir");
    } catch {
      t.skip("fs.symlink is not available on this platform");
      return;
    }

    assert.equal(sameRealFilePath(path.join(linkRoot, "a.ts"), filePath), true);
    assert.equal(sameRealFilePath(filePath, path.join(linkRoot, "a.ts")), true);
    assert.equal(sameRealFilePath(path.join(linkRoot, "a.ts"), otherPath), false);
    assert.equal(sameRealFilePath("/workspace/demo/missing.ts", "/workspace/demo/missing.ts"), true);
  } finally {
    await fs.rm(realRoot, { recursive: true, force: true });
    await fs.rm(linkRoot, { force: true });
  }
});

test("isRealPathInsideWorkspace follows symlinks and stays fail-closed", async (t) => {
  const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-realpath-ws-"));
  const outsideRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-realpath-out-"));
  try {
    const insideFile = path.join(workspaceRoot, "inside.txt");
    await fs.writeFile(insideFile, "inside", "utf8");
    assert.equal(isRealPathInsideWorkspace(workspaceRoot, insideFile), true);

    const dotted = path.join(workspaceRoot, "..changes.patch");
    await fs.writeFile(dotted, "dotted", "utf8");
    assert.equal(isRealPathInsideWorkspace(workspaceRoot, dotted), true);

    assert.equal(
      isRealPathInsideWorkspace(workspaceRoot, path.join(workspaceRoot, "missing.txt")),
      true,
      "missing in-workspace path should reach file-not-found, not the escape warning"
    );
    assert.equal(
      isRealPathInsideWorkspace(workspaceRoot, path.join(outsideRoot, "missing-outside.txt")),
      false
    );

    const outsideFile = path.join(outsideRoot, "secret.txt");
    await fs.writeFile(outsideFile, "secret", "utf8");
    const linkPath = path.join(workspaceRoot, "escape.txt");
    try {
      await fs.symlink(outsideFile, linkPath);
    } catch {
      t.skip("fs.symlink is not available on this platform");
      return;
    }
    assert.equal(isRealPathInsideWorkspace(workspaceRoot, linkPath), false);

    const escapeDir = path.join(workspaceRoot, "escape");
    try {
      await fs.symlink(outsideRoot, escapeDir, "dir");
    } catch (error) {
      const code = typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: unknown }).code
        : undefined;
      if (code === "EPERM" || code === "EACCES" || code === "ENOTSUP") {
        return;
      }
      throw error;
    }
    assert.equal(
      isRealPathInsideWorkspace(workspaceRoot, path.join(workspaceRoot, "escape", "missing.txt")),
      false,
      "missing file under a directory symlink to outside"
    );
  } finally {
    await fs.rm(workspaceRoot, { recursive: true, force: true });
    await fs.rm(outsideRoot, { recursive: true, force: true });
  }
});

test("stageExternalPatchInWorkspace copies an outside patch into the workspace", async () => {
  const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-stage-ws-"));
  const outsideRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-stage-out-"));
  try {
    const outsidePatch = path.join(outsideRoot, "changes.patch");
    await fs.writeFile(outsidePatch, "diff --git a/x b/x\n", "utf8");
    const staged = await stageExternalPatchInWorkspace(workspaceRoot, outsidePatch);
    try {
      assert.notEqual(staged.patchPath, outsidePatch);
      assert.equal(isPathInsideWorkspace(workspaceRoot, staged.patchPath), true);
      assert.ok(staged.patchPath.startsWith(path.join(workspaceRoot, ".patchloom") + path.sep));
      assert.equal(await fs.readFile(staged.patchPath, "utf8"), "diff --git a/x b/x\n");
    } finally {
      await staged.cleanup();
    }
    await assert.rejects(() => fs.access(staged.patchPath));
  } finally {
    await fs.rm(workspaceRoot, { recursive: true, force: true });
    await fs.rm(outsideRoot, { recursive: true, force: true });
  }
});

test("stageExternalPatchInWorkspace leaves an inside patch in place", async () => {
  const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-stage-inside-"));
  try {
    const insidePatch = path.join(workspaceRoot, "changes.patch");
    await fs.writeFile(insidePatch, "inside", "utf8");
    const staged = await stageExternalPatchInWorkspace(workspaceRoot, insidePatch);
    assert.equal(staged.patchPath, insidePatch);
    await staged.cleanup();
    assert.equal(await fs.readFile(insidePatch, "utf8"), "inside");
  } finally {
    await fs.rm(workspaceRoot, { recursive: true, force: true });
  }
});

test("preview file stays under the workspace and the cwd is that workspace", () => {
  const workspaceRoot = path.join("/workspace", "demo");
  const location = previewWorkspaceFile(workspaceRoot, "src/app.ts", "abc");
  assert.equal(previewCwd(workspaceRoot), workspaceRoot);
  assert.ok(location.filePath.startsWith(path.join(workspaceRoot, ".patchloom")));
  assert.equal(location.filePath.includes(`${path.sep}tmp${path.sep}`), false);
  assert.equal(path.basename(location.filePath), "app.ts");
  assert.deepEqual(newBackupSessionNames(["old"], ["old", "1792_preview"]), ["1792_preview"]);
  assert.deepEqual(newBackupSessionNames([], []), []);
});

test("seedFromSelection keeps the first line and scratch text keeps newlines", () => {
  assert.equal(seedFromSelection("anchor line\nsecond"), "anchor line");
  assert.equal(seedFromSelection(undefined), "");
  assert.equal(contentFromScratch("one\r\ntwo\n"), "one\ntwo\n");
});

test("search hit parser opens path:line and files-without-match at line 1", () => {
  assert.deepEqual(parseSearchHitLines("src/app.ts:12:TODO\nC:\\work\\app.ts:4:hit\n"), [
    { path: "src/app.ts", line: 12 },
    { path: "C:\\work\\app.ts", line: 4 }
  ]);
  assert.deepEqual(parseFilesWithoutMatchLines("src/clean.ts\n\n"), [
    { path: "src/clean.ts", line: 1 }
  ]);
});

test("undo args cover latest, session, and path", () => {
  assert.deepEqual(buildUndoQuickAction("/workspace/demo").args, ["undo"]);
  assert.deepEqual(buildUndoQuickAction("/workspace/demo", { kind: "session", sessionId: "abc" }).args, [
    "undo", "--session", "abc"
  ]);
  assert.deepEqual(buildUndoQuickAction("/workspace/demo", { kind: "path", relativePath: "src/app.ts" }).args, [
    "undo", "--path", "src/app.ts"
  ]);
});

test("empty clipboard patch text is an error and preview documents use patchloom-preview", () => {
  assert.equal(emptyClipboardPatchMessage("  "), "The clipboard has no patch text.");
  assert.equal(emptyClipboardPatchMessage("diff --git a/x b/x\n"), undefined);
  const id = rememberPreviewBody("preview body\n");
  assert.equal(previewBodyForId(id), "preview body\n");
  assert.equal(PATCHLOOM_PREVIEW_SCHEME, "patchloom-preview");
});

test("stageExternalPatchInWorkspace copies a workspace symlink to an outside patch", async (t) => {
  const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-stage-symlink-ws-"));
  const outsideRoot = await fs.mkdtemp(path.join(os.tmpdir(), "patchloom-stage-symlink-out-"));
  try {
    const outsidePatch = path.join(outsideRoot, "changes.patch");
    await fs.writeFile(outsidePatch, "diff --git a/x b/x\n", "utf8");
    const linkPath = path.join(workspaceRoot, "escape.patch");
    try {
      await fs.symlink(outsidePatch, linkPath);
    } catch {
      t.skip("fs.symlink is not available on this platform");
      return;
    }
    const staged = await stageExternalPatchInWorkspace(workspaceRoot, linkPath);
    try {
      assert.notEqual(staged.patchPath, linkPath);
      assert.equal(isPathInsideWorkspace(workspaceRoot, staged.patchPath), true);
      assert.equal(isRealPathInsideWorkspace(workspaceRoot, staged.patchPath), true);
      assert.equal(await fs.readFile(staged.patchPath, "utf8"), "diff --git a/x b/x\n");
    } finally {
      await staged.cleanup();
    }
    await assert.rejects(() => fs.access(staged.patchPath));
    assert.equal(await fs.readFile(outsidePatch, "utf8"), "diff --git a/x b/x\n");
  } finally {
    await fs.rm(workspaceRoot, { recursive: true, force: true });
    await fs.rm(outsideRoot, { recursive: true, force: true });
  }
});

test("workspaceTargetStatMessage names a missing file and keeps other stat errors", () => {
  assert.equal(
    workspaceTargetStatMessage("src/a.ts", { code: "ENOENT" }),
    "File not found: src/a.ts. Use Create a new file, or pick an existing file."
  );
  assert.equal(
    workspaceTargetStatMessage("src/a.ts", { code: "ENOTDIR" }),
    "File not found: src/a.ts. Use Create a new file, or pick an existing file."
  );
  const denied = Object.assign(new Error("EACCES: permission denied"), { code: "EACCES" });
  assert.match(workspaceTargetStatMessage("src/a.ts", denied), /permission denied/);
});
