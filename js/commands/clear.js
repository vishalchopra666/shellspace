import { Command } from "../core/Command.js";

export default new Command()
  .command("clear")
  .alias("cls")
  .desc("Clear the active tab output")
  .attach((ctx) => {
    ctx.app.clearActiveTab();
    return "";
  });