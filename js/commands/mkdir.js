import { Command } from "../core/Command.js";

export default new Command()
  .command("mkdir")
  .desc("Create a new folder")
  .attach((ctx, args) => {
    const target = args[0];
    if (!target) return "Usage: mkdir <folder-name>";
    const created = ctx.fs.mkdir(target);
    return `Created folder: ${created}/`;
  });