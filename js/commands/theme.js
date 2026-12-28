import { Command } from "../core/Command.js";

const ALLOWED = new Set(["mac", "windows", "linux"]);

export default new Command()
  .command("theme")
  .desc("Switch OS theme: theme <mac|windows|linux>")
  .attach((ctx, args) => {
    const next = (args[0] || "").toLowerCase();
    if (!ALLOWED.has(next)) {
      return `Current: ${ctx.settings.get("theme")} | Available: mac, windows, linux`;
    }
    ctx.settings.set("theme", next);
    return `Theme switched to ${next}`;
  });