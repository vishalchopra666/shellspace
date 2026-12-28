import { Command } from "../core/Command.js";
import { formatJsonFile, formatTable } from "../core/Formatter.js";

export default new Command()
  .command("cat")
  .desc("Read a file (supports --raw and --table for JSON)")
  .attach(async (ctx, args) => {
    const flags = new Set(args.filter((a) => a.startsWith("--")));
    const target = args.find((a) => !a.startsWith("--"));
    if (!target) return "Usage: cat <file> [--raw | --table]";

    const raw = await ctx.fs.read(target);
    if (raw === null) return `cat: ${target}: No such file`;

    if (flags.has("--raw")) return raw;

    if (target.endsWith(".json")) {
      if (flags.has("--table")) {
        try {
          const data = JSON.parse(raw);
          const rows = Array.isArray(data) ? data : data.items || [data];
          return formatTable(rows);
        } catch {
          return raw;
        }
      }
      return formatJsonFile(target, raw);
    }

    return raw;
  });