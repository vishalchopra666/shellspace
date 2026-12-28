import { Command } from "../core/Command.js";

export default new Command()
  .command("touch")
  .desc("Create an empty file (supports paths like notes/my-note.json)")
  .attach(async (ctx, args) => {
    const target = args[0];
    if (!target) return "Usage: touch <path/to/file>";
    const norm = await ctx.fs.write(target, target.endsWith(".json") ? JSON.stringify({ type: "notes", items: [] }, null, 2) : "");
    return `Created file: ${norm}`;
  });