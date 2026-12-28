import { Command } from "../core/Command.js";

export default new Command()
  .command("save")
  .desc("Download a JSON dataset or 'all'")
  .attach(async (ctx, args) => {
    const target = args[0] || "all";
    return ctx.fs.download(target);
  });