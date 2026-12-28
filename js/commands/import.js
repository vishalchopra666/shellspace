import { Command } from "../core/Command.js";

export default new Command()
  .command("import")
  .desc("Import a JSON backup file into local storage overlay")
  .attach((ctx) => {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json";
      input.addEventListener("change", async () => {
        const file = input.files?.[0];
        if (!file) return resolve("import: cancelled");
        try {
          const msg = await ctx.fs.importBundle(file);
          resolve(msg);
        } catch (err) {
          resolve(`import: invalid JSON (${err.message})`);
        }
      });
      input.click();
    });
  });