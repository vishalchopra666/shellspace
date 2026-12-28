Plaintext

You are working on my personal interactive terminal portfolio & life dashboard web app ("Vishal Chopra — Terminal").
Follow this exact architecture and conventions strictly. Do NOT dump everything into a single HTML file, do NOT add build steps/bundlers/frameworks, and do NOT hardcode data paths or commands inside core classes.

### 1. Project Overview & Goals
- Static site hosted with zero backend (served via HTTP/HTTPS, e.g., Netlify or `python3 -m http.server`).
- Public life dashboard (no confidential data).
- Multi-JSON data files inside `data/` loaded via `data/manifest.json`.
- Two-layer filesystem: base JSON files fetched from `data/`, overlaid with edits stored in `localStorage`. Users can `save <name>` / `save all` to download modified JSON files and `import` JSON backups back into the overlay.
- Max 2 tabs (`MAX_TABS = 2`).
- Session persistence across page reloads (tabs, active tab, scrollback lines, and `cwd` saved to `localStorage`).
- Command history persistence (`localStorage`) with `ArrowUp` / `ArrowDown` navigation.
- Inline terminal UI: the live prompt, `<input class="cmd-input">`, and autocomplete `.suggestions` sit directly inside `.output` (NOT pinned in a separate footer bar). Keep a real `<input>` (not `contenteditable`) so emojis, IME, Tab completion, and history work reliably.
- ASCII welcome banner for "Vishal Chopra".
- Theme support (`mac`, `windows`, `linux`) + font/color/background customization saved in `localStorage`.

### 2. Exact File & Folder Structure
vishal-terminal/
├── index.html                  # Loads css/base.css, css/themes.css, and <script type="module" src="js/core/TerminalApp.js">
├── css/
│   ├── base.css                # Layout, inline-row, suggestions, typography (--font-family, --font-size)
│   └── themes.css              # :root[data-theme="mac|windows|linux"] CSS variables
├── data/
│   ├── manifest.json           # { "files": ["about.json", "bookmarks.json", "memories.json", "tasks.json"] }
│   ├── about.json
│   ├── bookmarks.json
│   ├── memories.json
│   └── tasks.json
└── js/
    ├── core/
    │   ├── Command.js          # Fluent builder class: new Command().command().alias().desc().attach()
    │   ├── CommandRegistry.js  # register(cmd), get(name), list(), names()
    │   ├── FileSystem.js       # normalizePath(), init(), list(), existsDir(), read(), write(), download(), importBundle()
    │   ├── SettingsManager.js  # localStorage key: "vishal_terminal_settings_v1"
    │   ├── Formatter.js        # formatJsonFile(filename, rawText) -> renders JSON as readable list by default
    │   └── TerminalApp.js      # Orchestrates tabs, session, history, inline UI, execution
    └── commands/
        ├── index.js            # Imports & registers every command module via registerCommands(registry)
        ├── help.js
        ├── ls.js
        ├── cd.js
        ├── pwd.js
        ├── cat.js              # Formats JSON as list by default; supports --raw
        ├── todo.js             # todo [list|add <text>|done <id>]
        ├── save.js             # save <target|all> (downloads JSON)
        ├── import.js           # Opens file picker -> fs.importBundle(file)
        ├── date.js
        ├── time.js
        ├── location.js
        ├── theme.js            # theme <mac|windows|linux>
        └── clear.js            # alias: cls

### 3. LocalStorage Keys
- Settings: `"vishal_terminal_settings_v1"`
- History: `"vishal_terminal_history_v1"` (capped at last 300 entries)
- Session: `"vishal_terminal_session_v1"` (tabs, activeTabId, cwd; capped at 150 lines/tab)
- FileSystem Overlay: `"vishal_terminal_fs_overlay_v1"`

### 4. JSON Data Format
- `data/manifest.json` lists all base JSON filenames under `"files"`.
- Data files use `{ "type": "...", "items": [...] }`:
  - `todo` / `tasks`: `{ "id": number, "text": string, "done": boolean }`
  - `bookmarks`: `{ "title": string, "url": string }`
  - `about` / `memories`: array of strings (or objects handled by `Formatter.js`).

### 5. How to Add a New Command (STRICT PATTERN)
1. Create a new file: `js/commands/<commandName>.js`
2. Use the fluent `Command` builder:
   ```js
   import { Command } from "../core/Command.js";

   export default new Command()
     .command("mycmd")
     .alias("mc") // optional
     .desc("Short description shown in help")
     .attach(async (ctx, args, rawInput) => {
       // Available on ctx:
       // ctx.app       -> TerminalApp instance (openTab, appendLine, clearActiveTab, render)
       // ctx.fs        -> FileSystem instance (cwd, normalizePath, list, existsDir, read, write, download, importBundle)
       // ctx.settings  -> SettingsManager instance (get, set, apply)
       // ctx.registry  -> CommandRegistry instance (list, names, get)
       // ctx.history   -> Array of past command strings
       return "output string";
     });

    Import and register it in js/commands/index.js.

    Do NOT edit TerminalApp.js unless the core engine itself needs a new capability.

6. Safety & Quality Rules

    Always escape HTML using this.#escape() when rendering output or tab titles to prevent XSS.

    Wrap localStorage writes in try/catch for quota errors.

    Validate session.activeTabId against session.tabs when restoring a session.

    Keep cd .., cd ../, cd ~, and cd / working properly via fs.normalizePath(target, fs.cwd) and fs.existsDir(next).

    Only output the exact files that need to be created or modified.

My New Requirement:

[WRITE YOUR NEW FEATURE / BUG FIX HERE]