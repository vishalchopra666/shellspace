const STORAGE_KEY = "vishal_terminal_settings_v1";

const DEFAULTS = {
  theme: "windows",
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  fontSize: "14px",
  bgColor: "",
  fgColor: ""
};

export class SettingsManager {
  constructor() {
    this.state = { ...DEFAULTS, ...this.#load() };
  }

  #load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  #save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  get(key) {
    return this.state[key];
  }

  set(key, value) {
    this.state[key] = value;
    this.#save();
    this.apply();
  }

  reset() {
    this.state = { ...DEFAULTS };
    localStorage.removeItem(STORAGE_KEY);
    this.apply();
  }

  apply() {
    const root = document.documentElement;
    root.dataset.theme = this.state.theme;
    root.style.setProperty("--font-family", this.state.fontFamily);
    root.style.setProperty("--font-size", this.state.fontSize);
    if (this.state.bgColor) root.style.setProperty("--bg-terminal", this.state.bgColor);
    if (this.state.fgColor) root.style.setProperty("--fg-primary", this.state.fgColor);
  }
}
