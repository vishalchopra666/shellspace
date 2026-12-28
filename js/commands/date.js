import { Command } from "../core/Command.js";

export default new Command()
  .command("date")
  .desc("Show current date")
  .attach(() => new Date().toLocaleDateString("en-IN", { dateStyle: "full" }));