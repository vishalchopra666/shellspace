import { Command } from "../core/Command.js";

export default new Command()
  .command("pwd")
  .desc("Print current working directory")
  .attach((ctx) => ctx.fs.cwd);