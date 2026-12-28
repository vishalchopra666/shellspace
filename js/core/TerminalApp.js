import { CommandRegistry } from "./CommandRegistry.js";
import { FileSystem } from "./FileSystem.js";
import { SettingsManager } from "./SettingsManager.js";
import { registerCommands } from "../commands/index.js";

const HISTORY_KEY = "vishal_terminal_history_v1";
const SESSION_KEY = "vishal_terminal_session_v1";
const MAX_TABS = 4;
const PROMPT_PREFIX = "hi@vishalchopra";

export const BANNER = String.raw`
VISHAL CHOPRA

Type 'help' for commands • 'save all' to backup
`.trim();

export class TerminalApp {
  constructor(rootEl) {
    this.root = rootEl;
    this.settings = new SettingsManager();
    this.fs = new FileSystem("data");
    this.registry = new CommandRegistry();
    this.history = this.#loadHistory();

    const session = this.#loadSession();
    if (session) {
      this.tabs = session.tabs;
      this.activeTabId = session.activeTabId;
      this.fs.cwd = session.cwd || "/";
    } else {
      this.tabs = [{ id: 1, title: "main", lines: [{ type: "out", text: BANNER }] }];
      this.activeTabId = 1;
    }
  }

  #loadSession() {
    try {
      const data = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (!data || !Array.isArray(data.tabs) || !data.tabs.length) return null;
      const validTab = data.tabs.some((t) => t.id === data.activeTabId);
      return {
        ...data,
        activeTabId: validTab ? data.activeTabId : data.tabs[0].id
      };
    } catch {
      return null;
    }
  }

  #saveSession() {
    const trimmedTabs = this.tabs.map((t) => ({
      ...t,
      lines: t.lines.slice(-150)
    }));
    try {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          tabs: trimmedTabs,
          activeTabId: this.activeTabId,
          cwd: this.fs.cwd
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  #loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    } catch {
      return [];
    }
  }

  #saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(this.history.slice(-300)));
    } catch {
      // Ignore storage quota errors
    }
  }

  get activeTab() {
    return this.tabs.find((t) => t.id === this.activeTabId) || this.tabs[0];
  }

  async mount() {
    this.settings.apply();
    registerCommands(this.registry);
    await this.fs.init();
    this.render();
  }

  openTab(title = "new tab") {
    if (this.tabs.length >= MAX_TABS) {
      this.appendLine(`Max ${MAX_TABS} tabs allowed.`, "out");
      this.render();
      return;
    }
    const id = this.tabs.length ? Math.max(...this.tabs.map((t) => t.id)) + 1 : 1;
    this.tabs.push({ id, title, lines: [] });
    this.activeTabId = id;
    this.render();
  }

  closeActiveTab() {
    const tab = this.activeTab;
    if (!tab || tab.title === "main" || tab.id === 1) {
      return "Cannot close the main tab.";
    }

    this.tabs = this.tabs.filter((t) => t.id !== tab.id);
    this.activeTabId = this.tabs[0].id;
    this.render();
    return null;
  }

  appendLine(text, type = "out") {
    this.activeTab.lines.push({ type, text: String(text) });
  }

  clearActiveTab() {
    this.activeTab.lines = [{ type: "out", text: BANNER }];
  }

  async execute(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    this.history.push(trimmed);
    this.#saveHistory();
    this.appendLine(`${PROMPT_PREFIX}:${this.fs.cwd}$ ${trimmed}`, "cmd");

    const [cmdName, ...args] =
      trimmed.match(/(?:[^\s"]+|"[^"]*")+/g)?.map((s) => s.replace(/^"|"$/g, "")) || [];
    const cmd = this.registry.get(cmdName);

    if (!cmd) {
      this.appendLine(`${cmdName}: command not found. Try 'help'.`, "out");
    } else {
      const ctx = {
        app: this,
        fs: this.fs,
        settings: this.settings,
        registry: this.registry,
        history: this.history
      };
      const out = await cmd.action(ctx, args, trimmed);
      if (out) this.appendLine(out, "out");
    }
    this.render();
  }

  #renderSuggestions(suggEl, inputEl, matches) {
    suggEl.innerHTML = matches
      .map((m) => `<button type="button" class="suggestion-pill">${this.#escape(m)}</button>`)
      .join("");
    suggEl.querySelectorAll(".suggestion-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        inputEl.value = pill.textContent + " ";
        suggEl.innerHTML = "";
        inputEl.focus();
      });
    });
  }

  render() {
    this.#saveSession();
    const tab = this.activeTab;
    this.root.innerHTML = `
      <div class="terminal-window">
        <div class="titlebar">
          <div class="tabs">
            ${this.tabs
              .map(
                (t) =>
                  `<button class="tab ${t.id === this.activeTabId ? "active" : ""}" data-tab="${t.id}">${this.#escape(t.title)}</button>`
              )
              .join("")}
            ${this.tabs.length < MAX_TABS ? `<button class="tab" data-new-tab="1">+</button>` : ""}
          </div>
          <span>${this.#escape(String(this.settings.get("theme")))}</span>
        </div>
        <div class="output">
          ${tab.lines.map((l) => `<div class="line-${l.type}">${this.#formatLine(l.text)}</div>`).join("")}
          <form class="inline-row">
            <span class="prompt">${this.#escape(`${PROMPT_PREFIX}:${this.fs.cwd}$`)}</span>
            <input class="cmd-input" type="text" autocomplete="off" spellcheck="false" placeholder="Type a command (emojis supported)..." />
          </form>
          <div class="suggestions"></div>
        </div>
      </div>
    `;

    let histIdx = this.history.length;
    const outputEl = this.root.querySelector(".output");
    const inputEl = this.root.querySelector(".cmd-input");
    const suggEl = this.root.querySelector(".suggestions");
    outputEl.scrollTop = outputEl.scrollHeight;
    inputEl.focus();

    this.root.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTabId = Number(btn.dataset.tab);
        this.render();
      });
    });

    this.root.querySelector("[data-new-tab]")?.addEventListener("click", () => this.openTab());

    this.root.querySelector(".inline-row").addEventListener("submit", async (e) => {
      e.preventDefault();
      const val = inputEl.value;
      inputEl.value = "";
      suggEl.innerHTML = "";
      await this.execute(val);
    });

    inputEl.addEventListener("input", () => {
      const raw = inputEl.value.trimStart().toLowerCase();
      if (!raw || raw.includes(" ")) {
        suggEl.innerHTML = "";
        return;
      }
      const matches = this.registry.names().filter((n) => n.toLowerCase().startsWith(raw));
      this.#renderSuggestions(suggEl, inputEl, matches);
      outputEl.scrollTop = outputEl.scrollHeight;
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        histIdx = Math.max(0, histIdx - 1);
        inputEl.value = this.history[histIdx] || "";
        suggEl.innerHTML = "";
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        histIdx = Math.min(this.history.length, histIdx + 1);
        inputEl.value = this.history[histIdx] || "";
        suggEl.innerHTML = "";
      } else if (e.key === "Tab") {
        e.preventDefault();
        const q = inputEl.value.trim().toLowerCase();
        const matches = this.registry.names().filter((n) => n.toLowerCase().startsWith(q));
        if (!matches.length) {
          suggEl.innerHTML = "";
          return;
        }
        if (matches.length === 1) {
          inputEl.value = matches[0] + " ";
          suggEl.innerHTML = "";
          inputEl.focus();
          return;
        }
        this.#renderSuggestions(suggEl, inputEl, matches);
        outputEl.scrollTop = outputEl.scrollHeight;
      }
    });
  }

  #formatLine(str) {
    const text = String(str);
    const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
    let out = "";
    let lastIndex = 0;

    for (const match of text.matchAll(urlRegex)) {
      const url = match[0];
      const start = match.index ?? 0;
      out += this.#escape(text.slice(lastIndex, start));

      const cleanUrl = url.replace(/[),.;!?]+$/, "");
      const trailing = url.slice(cleanUrl.length);

      if (/^https?:\/\//i.test(cleanUrl)) {
        const safeHref = this.#escape(cleanUrl);
        out += `<a class="term-link" href="${safeHref}" target="_blank" rel="noopener noreferrer">${safeHref}</a>`;
      } else {
        out += this.#escape(cleanUrl);
      }
      out += this.#escape(trailing);
      lastIndex = start + url.length;
    }

    out += this.#escape(text.slice(lastIndex));
    return out;
  }

  #escape(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }
}

const root = document.getElementById("app");
if (root) {
  const app = new TerminalApp(root);
  app.mount();
}