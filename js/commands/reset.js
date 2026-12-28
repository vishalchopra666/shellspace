import { Command } from "../core/Command.js";

export default new Command()
  .command("reset")
  .desc("Reset data separately: reset <storage|settings|all>")
  .attach((ctx, args) => {
    const scope = (args[0] || "").toLowerCase();

    if (scope === "storage") {
      ctx.fs.resetOverlays();
      ctx.app.history = [];
      localStorage.removeItem("vishal_terminal_history_v1");
      localStorage.removeItem("vishal_terminal_session_v1");
      ctx.app.clearActiveTab();
      return "Local storage (files, overlays, history, session) reset. Reload for a fresh banner.";
    }

    if (scope === "settings") {
      ctx.settings.reset();
      return "Settings (theme, font, colors) reset to defaults.";
    }

    if (scope === "all") {
      ctx.settings.reset();
      ctx.fs.resetOverlays();
      ctx.app.history = [];
      localStorage.removeItem("vishal_terminal_history_v1");
      localStorage.removeItem("vishal_terminal_session_v1");
      ctx.app.clearActiveTab();
      return "All settings and local storage reset.";
    }

    return "Usage: reset <storage|settings|all>\n  storage  - clears local files/folders, edits, history & session\n  settings - resets theme, font & colors to default\n  all      - resets everything";
  });