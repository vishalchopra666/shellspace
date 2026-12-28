import { Command } from "../core/Command.js";

export default new Command()
  .command("close")
  .alias("exit")
  .desc("Close the current tab (if not the main tab)")
  .attach((ctx) => {
    const error = ctx.app.closeActiveTab();
    if (error) return error;
  });