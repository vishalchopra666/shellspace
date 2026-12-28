import { Command } from "../core/Command.js";

export default new Command()
  .command("ls")
  .desc("List files and folders in current or given path")
  .attach((ctx, args) => {
    const entries = ctx.fs.list(args[0] || ctx.fs.cwd);
    return entries.length ? entries.join("  ") : "(empty)";
  });