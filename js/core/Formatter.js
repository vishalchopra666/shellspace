export function formatJsonFile(filename, rawText) {
  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    return rawText;
  }

  const items = Array.isArray(data) ? data : data.items;
  if (!Array.isArray(items)) return rawText;

  const kind = data.type || filename.replace(/\.json$/i, "");

  if (kind === "todo" || kind === "tasks") {
    return items
      .map((item, i) => `${item.id ?? i + 1}. [${item.done ? "x" : " "}] ${item.text ?? item.title}`)
      .join("\n");
  }

  if (kind === "bookmarks") {
    return items
      .map((item, i) => `${i + 1}. ${item.title} — ${item.url}`)
      .join("\n");
  }

  return items
    .map((item, i) => `${i + 1}. ${typeof item === "string" ? item : JSON.stringify(item)}`)
    .join("\n");
}

export function formatTable(rows, columns = null) {
  if (!Array.isArray(rows) || !rows.length) return "(empty table)";

  const cols = columns || [...new Set(rows.flatMap((r) => Object.keys(r || {})))];
  if (!cols.length) return "(empty table)";

  const cell = (row, col) => String(row?.[col] ?? "");
  const widths = cols.map((col) =>
    Math.max(col.length, ...rows.map((r) => cell(r, col).length))
  );

  const line = (left, mid, right, fill = "─") =>
    left + widths.map((w) => fill.repeat(w + 2)).join(mid) + right;

  const renderRow = (values) =>
    "│ " + values.map((v, i) => String(v).padEnd(widths[i])).join(" │ ") + " │";

  const out = [
    line("┌", "┬", "┐"),
    renderRow(cols.map((c) => c.toUpperCase())),
    line("├", "┼", "┤"),
    ...rows.map((r) => renderRow(cols.map((c) => cell(r, c)))),
    line("└", "┴", "┘")
  ];

  return out.join("\n");
}