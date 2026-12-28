import { Command } from "../core/Command.js";

const API_URL = "https://your-ai-server.com/api/chat"; // <-- update to your endpoint

export default new Command()
  .command("jarvis")
  .desc("Ask your AI server a question (e.g. jarvis what are you doing)")
  .attach(async (ctx, args) => {
    const prompt = args.join(" ").trim();
    if (!prompt) {
      return "Usage: jarvis <your message>\nExample: jarvis hi";
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt,
          message: prompt
        })
      });

      if (!res.ok) {
        return `jarvis: server returned ${res.status} ${res.statusText}`;
      }

      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const data = await res.json();
        const reply = data.reply ?? data.response ?? data.answer ?? data.message ?? JSON.stringify(data, null, 2);
        return `Jarvis: ${reply}`;
      }

      const text = await res.text();
      return `Jarvis: ${text.trim()}`;
    } catch (err) {
      return `jarvis: could not reach server (${err.message})`;
    }
  });