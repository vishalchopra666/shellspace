import { Command } from "../core/Command.js";


/*
How to call it

    No arguments: execute script.js or exec script.js

    Positional arguments: execute greet.js "Vishal Chopra" 2026

    Comma-separated flag: execute greet.js --args "Vishal,Kolkata"

    Inside your .js file, args is the array of strings (e.g. console.log("Hi", args[0]); 
    return args.length;), and ctx gives you { app, fs, settings, registry, history }.

    Notes

    1. Quote handling in TerminalApp.execute(): Your existing regex /(?:[^\s"]+|"[^"]*")+/g 
        already keeps quoted strings together as single tokens, so args arrives cleanly.

    2. Security: new AsyncFunction still runs in the browser's JS realm (not a hard 
        OS/iframe sandbox), so only run scripts you trust—especially on a public portfolio.

*/

function parseExecArgs(args) {
  let scriptArgs = [];
  let filename = null;

  for (let i = 0; i < args.length; i++) {
    const token = args[i];

    if (token === "--args" || token === "-a") {
      const next = args[i + 1];
      if (!next) {
        return { error: "exec: missing value after --args" };
      }
      scriptArgs = next
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      i++;
      continue;
    }

    if (token.startsWith("--args=")) {
      scriptArgs = token
        .slice("--args=".length)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      continue;
    }

    if (!filename) {
      filename = token;
    } else {
      // Allow positional args after the filename: exec script.js arg1 arg2
      scriptArgs.push(token);
    }
  }

  if (!filename) {
    return {
      error:
        "Usage: exec <filename.js> [args...]\nExamples:\n  exec hello.js\n  exec greet.js Vishal Kolkata\n  exec greet.js --args \"Vishal,Kolkata\""
    };
  }

  return { filename, scriptArgs };
}

export default new Command()
  .command("exec")
  .alias("execute")
  .desc("Execute a JS file from the virtual FS with optional arguments")
  .attach(async (ctx, args) => {
    const parsed = parseExecArgs(args);
    if (parsed.error) return parsed.error;

    const { filename, scriptArgs } = parsed;
    const code = await ctx.fs.read(filename);
    if (code === null || code === undefined) {
      return `exec: ${filename}: No such file`;
    }

    const logs = [];
    const sandboxConsole = {
      log: (...vals) => logs.push(vals.map(formatVal).join(" ")),
      warn: (...vals) => logs.push("[warn] " + vals.map(formatVal).join(" ")),
      error: (...vals) => logs.push("[err] " + vals.map(formatVal).join(" "))
    };

    try {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      const runner = new AsyncFunction("args", "ctx", "console", code);
      const result = await runner(scriptArgs, ctx, sandboxConsole);

      const parts = [...logs];
      if (result !== undefined) {
        parts.push(formatVal(result));
      }
      return parts.length ? parts.join("\n") : `(executed ${filename})`;
    } catch (err) {
      return `exec (${filename}): ${err.name}: ${err.message}`;
    }
  });

function formatVal(val) {
  if (typeof val === "string") return val;
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
}