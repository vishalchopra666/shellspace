import { Command } from "../core/Command.js";

export default new Command()
  .command("cd")
  .desc("Change directory (supports .., /, and folder names)")
  .attach((ctx, args) => {
    const raw = (args[0] || "/").trim();
    const target = raw === "~" ? "/" : raw;
    const next = ctx.fs.normalizePath(target, ctx.fs.cwd);

    if (!ctx.fs.existsDir(next)) {
      return `cd: no such directory: ${raw}`;
    }
    ctx.fs.cwd = next;
    return "";
  });