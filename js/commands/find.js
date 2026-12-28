import { Command } from "../core/Command.js";

function splitEntry(entry) {
  const clean = String(entry).replace(/^\/+/, "");
  const parts = clean.split("/").filter(Boolean);
  const file = parts.pop() || "";
  const dir = parts.length ? `/${parts.join("/")}` : "/";
  const path = `/${clean}`;
  return { file, dir, path };
}

export default new Command()
  .command("find")
  .alias("search")
  .desc("Search files in manifest.json and show their location")
  .attach(async (ctx, args) => {
    const query = args.join(" ").trim().toLowerCase();
    if (!query) {
      return "Usage: find <filename|query>   (e.g. find i.md, find watchlist, find tasks.json)";
    }

    let raw = await ctx.fs.read("data/manifest.json");
    if (!raw) {
      try {
        const res = await fetch("./data/manifest.json", { cache: "no-store" });
        if (res.ok) raw = await res.text();
      } catch {
        // ignore network/file errors
      }
    }
    if (!raw) {
      return "find: manifest.json not found";
    }

    let files = [];
    try {
      const parsed = JSON.parse(raw);
      files = Array.isArray(parsed?.files) ? parsed.files : [];
    } catch {
      return "find: invalid JSON in manifest.json";
    }

    const matches = files
      .map(splitEntry)
      .filter(({ file, path }) => file.toLowerCase().includes(query) || path.toLowerCase().includes(query));

    if (!matches.length) {
      return `No matches for '${query}' in manifest.json.`;
    }

    return matches
      .map((m) => `${m.file}  ->  ${m.dir}  (${m.path})`)
      .join("\n");
  });