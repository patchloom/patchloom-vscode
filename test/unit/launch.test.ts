import assert from "node:assert/strict";
import { execFile, spawn, type ChildProcess } from "node:child_process";
import test from "node:test";
import { execPatchloomFile, killPatchloomChild, patchloomLaunch } from "../../src/binary/launch.js";

test("patchloomLaunch runs exe and unix binaries directly", () => {
  const exe = patchloomLaunch("C:\\tools\\patchloom.exe", ["--version"], "win32", "C:\\Windows\\System32\\cmd.exe");
  assert.equal(exe.file, "C:\\tools\\patchloom.exe");
  assert.deepEqual(exe.args, ["--version"]);
  assert.equal(exe.shell, false);
  assert.equal(exe.windowsVerbatimArguments, false);

  const unix = patchloomLaunch("/usr/local/bin/patchloom", ["mcp-server"], "darwin");
  assert.equal(unix.file, "/usr/local/bin/patchloom");
  assert.deepEqual(unix.args, ["mcp-server"]);
  assert.equal(unix.shell, false);
});

test("patchloomLaunch runs cmd and bat shims through ComSpec without shell", () => {
  for (const name of ["patchloom.cmd", "patchloom.CMD", "patchloom.bat"]) {
    const launch = patchloomLaunch(`C:\\npm\\${name}`, ["--version"], "win32", "C:\\Windows\\System32\\cmd.exe");
    assert.equal(launch.file, "C:\\Windows\\System32\\cmd.exe");
    assert.equal(launch.shell, false);
    assert.equal(launch.windowsVerbatimArguments, true);
    assert.deepEqual(launch.args.slice(0, 3), ["/d", "/s", "/c"]);
    assert.match(launch.args[3] ?? "", /patchloom\.(cmd|bat)/i);
    assert.match(launch.args[3] ?? "", /--version/);
  }

  const fallback = patchloomLaunch("C:\\npm\\patchloom.cmd", ["mcp-server"], "win32", "  ");
  const comSpecFromEnv = process.env.ComSpec?.trim();
  assert.equal(fallback.file, comSpecFromEnv && comSpecFromEnv.length > 0 ? comSpecFromEnv : "cmd.exe");
  assert.equal(fallback.shell, false);

  const spaced = patchloomLaunch(
    "C:\\Users\\Ada Lovelace\\npm\\patchloom.cmd",
    ["--version"],
    "win32",
    "C:\\Windows\\System32\\cmd.exe"
  );
  assert.equal(spaced.args[3]?.startsWith("\""), true);
  assert.equal(spaced.args[3]?.endsWith("\""), true);
  const inner = spaced.args[3]?.slice(1, -1) ?? "";
  assert.match(inner, /^"C:\\Users\\Ada Lovelace\\npm\\patchloom.cmd"/);

  const trailingSlash = patchloomLaunch("C:\\npm\\patchloom.cmd", ["C:\\work\\"], "win32", "cmd.exe");
  assert.match(trailingSlash.args[3] ?? "", /"C:\\work\\\\"/);
  const percent = patchloomLaunch("C:\\npm\\patchloom.cmd", ["--new=%PATH%"], "win32", "cmd.exe");
  assert.match(percent.args[3] ?? "", /%%PATH%%/);
  assert.throws(
    () => patchloomLaunch("C:\\npm\\patchloom.cmd", ["a\nb"], "win32", "cmd.exe"),
    /newline/
  );

  const bare = patchloomLaunch("patchloom", ["mcp-server"], "win32", "cmd.exe");
  assert.equal(bare.file, "cmd.exe");
  assert.equal(bare.shell, false);
  assert.deepEqual(bare.args.slice(0, 3), ["/d", "/s", "/c"]);

  const hostQuoted = patchloomLaunch(
    "C:\\Users\\Ada Lovelace\\npm\\patchloom.cmd",
    ["mcp-server"],
    "win32",
    "cmd.exe",
    false
  );
  assert.equal(hostQuoted.windowsVerbatimArguments, false);
  assert.equal(
    hostQuoted.args[3],
    "\"C:\\Users\\Ada Lovelace\\npm\\patchloom.cmd\" mcp-server"
  );
});

test("execPatchloomFile runs a direct binary and keeps stdout text", async () => {
  const result = await execPatchloomFile(process.execPath, ["-e", "process.stdout.write('ok')"], {
    timeout: 5_000,
    windowsHide: true
  });
  assert.equal(result.stdout, "ok");
  assert.equal(result.stderr, "");
});

test("killPatchloomChild kills a direct executable without taskkill", () => {
  let killed = false;
  const child = {
    pid: 4242,
    kill() {
      killed = true;
    }
  } as ChildProcess;
  killPatchloomChild(
    child,
    patchloomLaunch("C:\\tools\\patchloom.exe", ["--version"], "win32", "cmd.exe")
  );
  assert.equal(killed, true);
});

test("killPatchloomChild falls back to child.kill when taskkill exits non-zero", { skip: process.platform !== "win32" }, () => {
  let killed = false;
  const child = {
    pid: 50,
    kill() {
      killed = true;
    }
  } as ChildProcess;
  const launch = patchloomLaunch("patchloom.cmd", ["mcp-server"], "win32", "cmd.exe");
  let onExit: ((code: number | null) => void) | undefined;
  const killer = {
    unref() {
      return undefined;
    },
    on(event: string, handler: (code: number | null) => void) {
      if (event === "exit") {
        onExit = handler;
      }
      return killer;
    }
  };
  killPatchloomChild(child, launch, (() => killer) as unknown as typeof spawn);
  assert.equal(killed, false);
  onExit?.(1);
  assert.equal(killed, true);
});

test("killPatchloomChild stops a Windows cmd.exe grandchild", { skip: process.platform !== "win32" }, async () => {
  const launch = patchloomLaunch("patchloom.cmd", ["mcp-server"], "win32", "cmd.exe");
  const child = spawn(launch.file, ["/d", "/s", "/c", "ping -n 30 127.0.0.1"], { windowsHide: true });
  assert.equal(typeof child.pid, "number");
  const grandchildren = await waitForChildPids(child.pid as number);
  assert.ok(grandchildren.length > 0, "cmd.exe did not start ping");
  killPatchloomChild(child, launch);
  await delay(1000);
  for (const pid of grandchildren) {
    assert.equal(await processAlive(pid), false, `pid ${pid} still running`);
  }
});

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function execText(file: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(file, args, { windowsHide: true }, (error, stdout) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(stdout);
    });
  });
}

async function waitForChildPids(parentPid: number): Promise<number[]> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const stdout = await execText("powershell.exe", [
      "-NoProfile",
      "-Command",
      `(Get-CimInstance Win32_Process -Filter "ParentProcessId=${parentPid}").ProcessId`
    ]);
    const pids = stdout.split(/\s+/).map((part) => Number(part)).filter((pid) => pid > 0);
    if (pids.length > 0) {
      return pids;
    }
    await delay(100);
  }
  return [];
}

async function processAlive(pid: number): Promise<boolean> {
  try {
    const stdout = await execText("tasklist", ["/FI", `PID eq ${pid}`, "/FO", "CSV", "/NH"]);
    return stdout.includes(`"${pid}"`);
  } catch {
    return false;
  }
}
