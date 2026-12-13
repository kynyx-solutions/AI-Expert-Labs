/** CSV for spreadsheet apps: UTF-8 BOM, quoted cells, and text that looks like a formula is defused. */
const cell = (v) => {
  let s = v === undefined || v === null ? "" : v instanceof Date ? v.toISOString() : String(v);
  // Stop spreadsheet apps from running text as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
export const toCsv = (columns, rows) =>
  "﻿" + [columns.map(([h]) => cell(h)).join(","), ...rows.map((r) => columns.map(([, f]) => cell(f(r))).join(","))].join("\r\n");

