export class Command {
  constructor() {
    this.name = "";
    this.description = "";
    this.aliases = [];
    this.action = async () => "";
  }

  command(name) {
    this.name = name.trim();
    return this;
  }

  desc(text) {
    this.description = text;
    return this;
  }

  alias(...names) {
    this.aliases = names;
    return this;
  }

  attach(fn) {
    this.action = fn;
    return this;
  }
}