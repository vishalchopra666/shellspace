import { Command } from "../core/Command.js";

export default new Command()
  .command("help")
  .alias("?")
  .desc("List all registered commands")
  .attach((ctx) => {
    const rows = ctx.registry
      .list()
      .map((cmd) => `${cmd.name.padEnd(12)} ${cmd.description || ""}`);
    return rows.join("\n");
  });