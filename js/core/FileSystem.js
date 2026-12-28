const OVERLAY_KEY = "vishal_terminal_fs_overlay_v1";

export class FileSystem {
  constructor(basePath = "data") {
    this.basePath = basePath.replace(/\/+$/, "");
    this.cwd = "/";
    this.files = new Map(); // path -> string content
    this.overlays = this.#loadOverlays();
  }

  mkdir(path) {
    const norm = this.normalizePath(path);
    if (norm === "/") return "/";
    const marker = `${norm}/.keep`;
    this.overlays[marker] = "";
    this.#saveOverlays();
    return norm;
  }

  remove(target) {
    const norm = this.normalizePath(target);
    if (norm === "/") return { removed: 0, error: "rm: cannot remove root directory '/'" };

    const dirPrefix = `${norm}/`;
    let removed = 0;

    for (const key of Object.keys(this.overlays)) {
      if (key === norm || key.startsWith(dirPrefix)) {
        delete this.overlays[key];
        removed++;
      }
    }

    if (removed > 0) this.#saveOverlays();
    return { removed, error: removed ? null : `rm: no local file or folder '${target}' (base files in data/ cannot be deleted)` };
  }

  resetOverlays() {
    this.overlays = {};
    this.#saveOverlays();
    this.cwd = "/";
  }

  #loadOverlays() {
    try {
      return JSON.parse(localStorage.getItem(OVERLAY_KEY) || "{}");
    } catch {
      return {};
    }
  }

  #saveOverlays() {
    localStorage.setItem(OVERLAY_KEY, JSON.stringify(this.overlays));
  }

  normalizePath(target, cwd = this.cwd) {
    const raw = target.startsWith("/") ? target : `${cwd}/${target}`;
    const parts = [];
    for (const part of raw.split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") parts.pop();
      else parts.push(part);
    }
    return "/" + parts.join("/");
  }

  async init() {
    const res = await fetch(`${this.basePath}/manifest.json`);
    if (!res.ok) throw new Error(`Failed to load ${this.basePath}/manifest.json`);
    const manifest = await res.json();
    const list = Array.isArray(manifest.files) ? manifest.files : [];

    await Promise.all(
      list.map(async (file) => {
        const clean = file.replace(/^\/+/, "");
        const fileRes = await fetch(`${this.basePath}/${clean}`);
        if (fileRes.ok) {
          this.files.set(`/${clean}`, await fileRes.text());
        }
      })
    );
  }

  list(path = this.cwd) {
    const norm = this.normalizePath(path);
    const prefix = norm === "/" ? "/" : `${norm}/`;
    const allPaths = new Set([...this.files.keys(), ...Object.keys(this.overlays)]);
    const entries = new Set();

    for (const p of allPaths) {
      if (!p.startsWith(prefix)) continue;
      const rest = p.slice(prefix.length);
      if (!rest || rest === ".keep") continue;
      const [first, ...restParts] = rest.split("/");
      entries.add(restParts.length ? `${first}/` : first);
    }
    return [...entries].sort();
  }

  existsDir(path) {
    const norm = this.normalizePath(path);
    if (norm === "/") return true;
    const prefix = `${norm}/`;
    const allPaths = [...this.files.keys(), ...Object.keys(this.overlays)];
    return allPaths.some((p) => p.startsWith(prefix));
}

  async read(target) {
    const norm = this.normalizePath(target);
    if (Object.prototype.hasOwnProperty.call(this.overlays, norm)) {
      return this.overlays[norm];
    }
    return this.files.get(norm) ?? null;
  }

  async write(target, content) {
    const norm = this.normalizePath(target);
    this.overlays[norm] = typeof content === "string" ? content : JSON.stringify(content, null, 2);
    this.#saveOverlays();
    return norm;
  }

  download(target = "all") {
    const payload = {};
    const allPaths = new Set([...this.files.keys(), ...Object.keys(this.overlays)]);
    const cleanTarget = target === "all" ? "/" : this.normalizePath(target);

    for (const p of allPaths) {
      const matches =
        target === "all" ||
        p === cleanTarget ||
        p === `${cleanTarget}.json` ||
        p.startsWith(`${cleanTarget.replace(/\/+$/, "")}/`);
      if (matches) {
        payload[p] = Object.prototype.hasOwnProperty.call(this.overlays, p)
          ? this.overlays[p]
          : this.files.get(p);
      }
    }

    const keys = Object.keys(payload);
    if (!keys.length) return `save: nothing matched '${target}'`;

    const filename = target === "all" ? "vishal-dashboard-backup.json" : `${target.replace(/\W+/g, "-")}.json`;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    return `Saved ${keys.length} file(s) -> ${filename}`;
  }

  async importBundle(file) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    let count = 0;
    for (const [path, content] of Object.entries(parsed)) {
      const norm = this.normalizePath(path);
      this.overlays[norm] = typeof content === "string" ? content : JSON.stringify(content, null, 2);
      count++;
    }
    this.#saveOverlays();
    return `Imported ${count} file(s) into local overlay.`;
  }
}