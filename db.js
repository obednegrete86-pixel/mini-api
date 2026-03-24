const fs = require("fs");
const path = require("path");

const dataDir = path.join(__dirname, "data");
const dataPath = path.join(dataDir, "inspections.json");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(dataPath)) {
  fs.writeFileSync(dataPath, "[]", "utf8");
}

function readInspections() {
  const raw = fs.readFileSync(dataPath, "utf8") || "[]";
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeInspections(rows) {
  fs.writeFileSync(dataPath, JSON.stringify(rows, null, 2), "utf8");
}

function addInspection(item) {
  const rows = readInspections();
  const nextId = rows.length ? rows[rows.length - 1].id + 1 : 1;
  const record = { id: nextId, ...item };
  rows.push(record);
  writeInspections(rows);
  return record;
}

module.exports = {
  readInspections,
  addInspection
};
