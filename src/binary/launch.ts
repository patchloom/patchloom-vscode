import { execFile, spawn, type ChildProcess, type ExecFileOptions } from "node:child_process";
import * as path from "node:path";

export interface PatchloomLaunchPlan {
  readonly file: string;
  readonly args: string[];
  /** Always false. `.cmd` shims go through `cmd.exe /d /s /c`, not `shell: true`. */
  readonly shell: false;
  readonly windowsVerbatimArguments: boolean;
}

/**
 * How to spawn a Patchloom binary.
 * Windows `npm install -g` exposes `patchloom.cmd`. Node `execFile` on that
 * shim fails with `spawn EINVAL` unless `cmd.exe` runs it.
 */
export function patchloomLaunch(
  binaryPath: string,
  args: readonly string[],
  platform: NodeJS.Platform = process.platform,
  comSpec?: string,
  verbatim = true
): PatchloomLaunchPlan {
  if (needsWindowsCommandProcessor(binaryPath, platform)) {
    const script = [binaryPath, ...args].map(quoteCmdArgument).join(" ");
    // `/s` strips one leading quote and the last quote. Callers that set
    // windowsVerbatimArguments must supply that pair. A host that quotes
    // argv itself (native MCP) must not get a second pair.
    const commandLine = verbatim ? `"${script}"` : script;
    return {
      file: resolveComSpec(platform, comSpec),
      args: ["/d", "/s", "/c", commandLine],
      shell: false,
      windowsVerbatimArguments: verbatim
    };
  }

  return {
    file: binaryPath,
    args: [...args],
    shell: false,
    windowsVerbatimArguments: false
  };
}

/**
 * Stop a Patchloom child. Windows `cmd.exe /c` shims do not die with their
 * grandchild when only `cmd.exe` is killed, so that path uses `taskkill /T`.
 */
export function killPatchloomChild(
  child: ChildProcess,
  launch: PatchloomLaunchPlan,
  spawnKill: typeof spawn = spawn
): void {
  if (process.platform === "win32" && isWindowsCmdExe(launch.file) && typeof child.pid === "number") {
    const killer = spawnKill("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], {
      windowsHide: true,
      stdio: "ignore"
    });
    killer.unref();
    killer.on("error", () => {
      child.kill();
    });
    killer.on("exit", (code) => {
      if (code !== 0) {
        child.kill();
      }
    });
    return;
  }
  child.kill();
}

export function armPatchloomKillTimer(
  child: ChildProcess,
  launch: PatchloomLaunchPlan,
  timeoutMs: number | undefined
): () => void {
  if (timeoutMs === undefined || timeoutMs <= 0) {
    return () => {};
  }
  const timer = setTimeout(() => {
    killPatchloomChild(child, launch);
  }, timeoutMs);
  return () => {
    clearTimeout(timer);
  };
}

export function execPatchloomFile(
  binaryPath: string,
  args: readonly string[],
  options: ExecFileOptions
): Promise<{ stdout: string; stderr: string }> {
  const launch = patchloomLaunch(binaryPath, args);
  const { timeout: timeoutMs, ...execOptions } = options;
  return new Promise((resolve, reject) => {
    let disarm = () => {};
    const child = execFile(launch.file, launch.args, {
      ...execOptions,
      encoding: "utf8",
      shell: launch.shell,
      windowsVerbatimArguments: launch.windowsVerbatimArguments
    }, (error, stdout, stderr) => {
      disarm();
      if (error) {
        reject(error);
        return;
      }
      resolve({
        stdout: typeof stdout === "string" ? stdout : "",
        stderr: typeof stderr === "string" ? stderr : ""
      });
    });
    disarm = armPatchloomKillTimer(child, launch, timeoutMs);
  });
}

function isWindowsCmdExe(file: string): boolean {
  return path.win32.basename(file).toLowerCase() === "cmd.exe";
}

function needsWindowsCommandProcessor(binaryPath: string, platform: NodeJS.Platform): boolean {
  if (platform !== "win32") {
    return false;
  }
  const extension = path.win32.extname(binaryPath).toLowerCase();
  if (extension === ".cmd" || extension === ".bat") {
    return true;
  }
  const bareName = !binaryPath.includes("\\")
    && !binaryPath.includes("/")
    && !path.win32.isAbsolute(binaryPath);
  return bareName && extension.length === 0;
}

function resolveComSpec(platform: NodeJS.Platform, comSpec?: string): string {
  if (comSpec && comSpec.trim().length > 0) {
    return comSpec;
  }
  if (platform === "win32") {
    const fromEnv = process.env.ComSpec;
    if (fromEnv && fromEnv.trim().length > 0) {
      return fromEnv;
    }
  }
  return "cmd.exe";
}

function quoteCmdArgument(value: string): string {
  if (/[\r\n]/.test(value)) {
    throw new Error(
      "Patchloom cannot pass a newline through the Windows npm shim (patchloom.cmd). Use the managed patchloom.exe, or keep this value on one line."
    );
  }
  const escaped = value.replaceAll("%", "%%");
  // A trailing \ escapes the next character. Unquoted, that is the space
  // before the next argument. Quoted, it escapes the closing quote.
  if (escaped.length === 0 || /[\s"&|<>^()]/.test(escaped) || escaped.endsWith("\\")) {
    const quoted = escaped.replaceAll("\"", "\"\"").replace(/\\+$/, (run) => run + run);
    return `"${quoted}"`;
  }
  return escaped;
}
