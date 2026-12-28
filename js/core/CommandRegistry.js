export class CommandRegistry {
  constructor() {
    this.map = new Map();
    this.unique = [];
  }

  register(cmd) {
    if (!cmd?.name || typeof cmd.action !== "function") {
      throw new Error("Invalid Command registration");
    }
    this.unique.push(cmd);
    this.map.set(cmd.name, cmd);
    for (const alias of cmd.aliases || []) {
      this.map.set(alias, cmd);
    }
    return this;
  }

  get(name) {
    return this.map.get(name);
  }

  list() {
    return [...this.unique];
  }

  names() {
    return [...this.map.keys()];
  }
}