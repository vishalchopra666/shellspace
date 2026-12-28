import { Command } from "../core/Command.js";

export default new Command()
  .command("location")
  .desc("Show browser timezone and locale")
  .attach(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";
    const locale = navigator.language || "en-IN";
    return `Timezone: ${tz}\nLocale: ${locale}`;
  });