const express = require("express");
const path = require("path");
const { readInspections, addInspection } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function toBit(value) {
  return value ? 1 : 0;
}

function formatDay(dateText) {
  const date = new Date(dateText);
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = date
    .toLocaleString("es-MX", { month: "short" })
    .toLowerCase()
    .replace(".", "");
  return `${day}-${month}`;
}

function dateKey(dateText) {
  const date = new Date(dateText);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/api/inspections", (req, res) => {
  const {
    unitId,
    client,
    operator,
    oilLiters,
    coolantLiters,
    hydraulicLiters,
    brakeAdjustment,
    lightAdjustment
  } = req.body;

  if (!unitId || !client || !operator) {
    return res.status(400).json({
      error: "Los campos ID, Cliente y Operador son obligatorios."
    });
  }

  const saved = addInspection({
    unitId: String(unitId).trim(),
    client: String(client).trim(),
    operator: String(operator).trim(),
    oilLiters: toNumber(oilLiters),
    coolantLiters: toNumber(coolantLiters),
    hydraulicLiters: toNumber(hydraulicLiters),
    brakeAdjustment: toBit(brakeAdjustment),
    lightAdjustment: toBit(lightAdjustment),
    inspectedAt: new Date().toISOString()
  });

  return res.status(201).json({ id: saved.id });
});

app.get("/api/inspections", (req, res) => {
  const rows = readInspections().slice(-200).reverse();
  return res.json(rows);
});

app.get("/api/charts/units", (req, res) => {
  const grouped = new Map();
  const rows = readInspections();

  for (const row of rows) {
    const key = dateKey(row.inspectedAt);
    if (!grouped.has(key)) {
      grouped.set(key, 0);
    }
    grouped.set(key, grouped.get(key) + 1);
  }

  const result = [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => ({
      day: formatDay(key),
      inspectedCount: count
    }));

  return res.json(result);
});

app.get("/api/charts/consumables", (req, res) => {
  const grouped = new Map();
  const rows = readInspections();

  for (const row of rows) {
    const key = dateKey(row.inspectedAt);
    if (!grouped.has(key)) {
      grouped.set(key, {
        oilLiters: 0,
        coolantLiters: 0,
        hydraulicLiters: 0,
        brakeAdjustments: 0,
        lightAdjustments: 0
      });
    }

    const current = grouped.get(key);
    current.oilLiters += toNumber(row.oilLiters);
    current.coolantLiters += toNumber(row.coolantLiters);
    current.hydraulicLiters += toNumber(row.hydraulicLiters);
    current.brakeAdjustments += toBit(row.brakeAdjustment);
    current.lightAdjustments += toBit(row.lightAdjustment);
  }

  const result = [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, values]) => ({
      day: formatDay(key),
      oilLiters: Number(values.oilLiters.toFixed(2)),
      coolantLiters: Number(values.coolantLiters.toFixed(2)),
      hydraulicLiters: Number(values.hydraulicLiters.toFixed(2)),
      brakeAdjustments: values.brakeAdjustments,
      lightAdjustments: values.lightAdjustments
    }));

  return res.json(result);
});

app.listen(PORT, () => {
  console.log(`mini-api corriendo en http://localhost:${PORT}`);
});
