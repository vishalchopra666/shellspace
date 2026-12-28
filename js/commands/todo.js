import { Command } from "../core/Command.js";
import { formatJsonFile } from "../core/Formatter.js";

const TODO_PATH = "/tasks.json";

const USAGE = [
  "Available todo commands:",
  "  todo list          Show all tasks",
  "  todo active        Show only active tasks",
  "  todo done          Show only completed tasks",
  "  todo add <text>    Add a new task",
  "  todo done <id>     Mark a task as completed",
  "  todo remove <id>   Remove a task by ID (alias: rm)"
].join("\n");

async function loadTodos(fs) {
  const raw = await fs.read(TODO_PATH);
  if (!raw) return { type: "todo", items: [] };
  try {
    const parsed = JSON.parse(raw);
    return {
      type: "todo",
      items: Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : []
    };
  } catch {
    return { type: "todo", items: [] };
  }
}

export default new Command()
  .command("todo")
  .desc("Manage tasks: todo [list|active|done|add <text>|done <id>|remove <id>]")
  .attach(async (ctx, args) => {
    const sub = args[0]?.toLowerCase();
    if (!sub || sub === "help") return USAGE;

    const doc = await loadTodos(ctx.fs);

    if (sub === "list" || sub === "all") {
      if (!doc.items.length) return "No tasks found.";
      return formatJsonFile("tasks.json", JSON.stringify(doc));
    }

    if (sub === "active") {
      const items = doc.items.filter((item) => !item.done);
      if (!items.length) return "No active tasks.";
      return formatJsonFile("tasks.json", JSON.stringify({ ...doc, items }));
    }

    if (sub === "add") {
      const text = args.slice(1).join(" ").trim();
      if (!text) return "Usage: todo add <task>";
      const nextId = doc.items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
      doc.items.push({ id: nextId, text, done: false });
      await ctx.fs.write(TODO_PATH, JSON.stringify(doc, null, 2));
      return `Added #${nextId}: ${text}`;
    }

    if (sub === "done") {
      if (!args[1]) {
        const items = doc.items.filter((item) => item.done);
        if (!items.length) return "No completed tasks.";
        return formatJsonFile("tasks.json", JSON.stringify({ ...doc, items }));
      }

      const id = Number(args[1]);
      const target = doc.items.find((item) => Number(item.id) === id);
      if (!target) return `todo: task #${args[1]} not found`;
      target.done = true;
      await ctx.fs.write(TODO_PATH, JSON.stringify(doc, null, 2));
      return `Completed #${id}: ${target.text}`;
    }

    if (sub === "remove" || sub === "rm") {
      if (!args[1]) return "Usage: todo remove <id>";
      const id = Number(args[1]);
      const index = doc.items.findIndex((item) => Number(item.id) === id);
      if (index === -1) return `todo: task #${args[1]} not found`;
      const [removed] = doc.items.splice(index, 1);
      await ctx.fs.write(TODO_PATH, JSON.stringify(doc, null, 2));
      return `Removed #${id}: ${removed.text}`;
    }

    return USAGE;
  });