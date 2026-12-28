import help from "./help.js";
import ls from "./ls.js";
import cd from "./cd.js";
import pwd from "./pwd.js";
import cat from "./cat.js";
import todo from "./todo.js";
import save from "./save.js";
import importCmd from "./import.js";
import date from "./date.js";
import time from "./time.js";
import location from "./location.js";
import theme from "./theme.js";
import clear from "./clear.js";
import mkdir from "./mkdir.js";
import touch from "./touch.js";
import rm from "./rm.js";
import reset from "./reset.js";
import watchlist from "./watchlist.js";
import jarvis from "./jarvis.js";
import close from "./close.js";
import exec from "./exec.js";
import find from "./find.js";

export function registerCommands(registry) {
  [help, ls, cd, pwd, cat, todo, save, importCmd, date, time, 
    location, theme, clear, mkdir, touch, rm, reset, watchlist, jarvis, close, exec, find]
    .forEach((cmd) => registry.register(cmd));
}