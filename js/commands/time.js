import { Command } from "../core/Command.js";

export default new Command()
  .command("time")
  .desc("Show current time")
  .attach(() => new Date().toLocaleTimeString("en-IN", { timeStyle: "medium" }));