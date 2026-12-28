import { Command } from "../core/Command.js";

export default new Command()
  .command("rm")
  .desc("Remove a local file or folder created in browser storage")
  .attach((ctx, args) => {
    const target = args[0];
    if (!target) return "Usage: rm <file-or-folder>";
    const { removed, error } = ctx.fs.remove(target);
    return error || `Removed ${removed} item(s).`;
  });