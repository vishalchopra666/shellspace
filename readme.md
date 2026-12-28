# ShellSpace

A modular, browser-based web terminal and personal workspace built to serve as a personal domain homepage (`vishalchopra.in`).

Unlike a simple static terminal portfolio, **ShellSpace** acts as a lightweight client-side workspace with a virtual filesystem, local storage overlay, task management, JSON/table viewers, tabbed navigation, JS script execution, and AI server integration.

---

## Features

- **Modular Command Architecture:** Adding new commands is straightforward—create a new file in the `commands/` folder and import it into `index.js`.
- **Virtual Filesystem & Local Overlay:** Navigate folders, read files, create new files/folders directly in browser storage, and search across `manifest.json`.
- **Backup & Restore:** Export individual JSON datasets (or everything) and re-import backups into your local storage overlay anytime.
- **Multiple OS Themes:** Switch seamlessly between `mac`, `windows`, and `linux` terminal themes.
- **Tabbed Interface:** Open and manage multiple terminal tabs without losing context.
- **Built-in Productivity & Utilities:** Includes task management (`todo`), a tabular `watchlist`, browser date/time/locale tools, and an `exec` command to run JS files from the virtual filesystem.
- **AI Integration:** Query your connected AI server directly from the prompt using the `jarvis` command.

---

## Available Commands

Run `help` inside the terminal to list all registered commands.

### Filesystem & Search
| Command | Description |
| :--- | :--- |
| `ls` | List files and folders in the current or given path |
| `cd` | Change directory (supports `..`, `/`, and folder names) |
| `pwd` | Print the current working directory |
| `cat` | Read a file (supports `--raw` and `--table` flags for JSON) |
| `find` | Search files in `manifest.json` and display their location |
| `mkdir` | Create a new folder in browser storage |
| `touch` | Create an empty file (supports paths like `notes/my-note.json`) |
| `rm` | Remove a local file or folder created in browser storage |
| `exec` | Execute a JS file from the virtual filesystem with optional arguments |

### Productivity & Data
| Command | Description |
| :--- | :--- |
| `todo` | Manage tasks: `todo [list\|active\|done\|add <text>\|done <id>\|remove <id>]` |
| `watchlist` | Display your watchlist as a formatted table |
| `save` | Download a JSON dataset or `all` |
| `import` | Import a JSON backup file into the local storage overlay |
| `reset` | Reset data selectively: `reset <storage\|settings\|all>` |

### System, UI & AI
| Command | Description |
| :--- | :--- |
| `help` | List all registered commands |
| `theme` | Switch OS theme: `theme <mac\|windows\|linux>` |
| `clear` | Clear the active tab output |
| `close` | Close the current tab (if not the main tab) |
| `date` | Show the current date |
| `time` | Show the current time |
| `location` | Show browser timezone and locale |
| `jarvis` | Ask your AI server a question (e.g., `jarvis what are you doing`) |

---

## Adding a Custom Command

ShellSpace is designed to be easy to extend:

1. Create a new command file inside the `commands/` directory (e.g., `commands/hello.js`).
2. Register and import it in `index.js`.
3. Reload the app—your new command will automatically appear in `help`.

---

## Local Storage & Data Safety

All edits made via `mkdir`, `touch`, `rm`, or `todo` are stored in your browser's **local storage overlay**, keeping your base static files intact. Use `save all` periodically to back up your data as JSON, and `import` to restore it on another device or browser.

---

## License

Personal project by [Vishal Chopra](https://vishalchopra.in). Feel free to explore and adapt for your own personal web workspace.

