const form = document.getElementById("inspectionForm");
const statusText = document.getElementById("status");

let unitsChart;
let consumablesChart;

function buildUnitsChart(labels = [], values = []) {
  const ctx = document.getElementById("unitsChart");
  unitsChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Unidades inspeccionadas",
          data: values,
          borderColor: "#2563eb",
          backgroundColor: "rgba(37,99,235,0.2)",
          fill: true,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

function buildConsumablesChart(labels = [], dataRows = {}) {
  const ctx = document.getElementById("consumablesChart");
  consumablesChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Aceite (L)",
          data: dataRows.oilLiters || [],
          backgroundColor: "#f59e0b"
        },
        {
          label: "Refrigerante (L)",
          data: dataRows.coolantLiters || [],
          backgroundColor: "#06b6d4"
        },
        {
          label: "Hidraulico (L)",
          data: dataRows.hydraulicLiters || [],
          backgroundColor: "#22c55e"
        },
        {
          label: "Ajuste balatas",
          data: dataRows.brakeAdjustments || [],
          backgroundColor: "#ef4444"
        },
        {
          label: "Ajuste focos",
          data: dataRows.lightAdjustments || [],
          backgroundColor: "#8b5cf6"
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        x: { stacked: true },
        y: { stacked: true, beginAtZero: true }
      }
    }
  });
}

async function refreshCharts() {
  const [unitsRes, consumablesRes] = await Promise.all([
    fetch("/api/charts/units"),
    fetch("/api/charts/consumables")
  ]);

  const units = await unitsRes.json();
  const consumables = await consumablesRes.json();

  const unitLabels = units.map((row) => row.day);
  const unitValues = units.map((row) => row.inspectedCount);

  if (!unitsChart) {
    buildUnitsChart(unitLabels, unitValues);
  } else {
    unitsChart.data.labels = unitLabels;
    unitsChart.data.datasets[0].data = unitValues;
    unitsChart.update();
  }

  const cLabels = consumables.map((row) => row.day);
  const rowData = {
    oilLiters: consumables.map((row) => row.oilLiters),
    coolantLiters: consumables.map((row) => row.coolantLiters),
    hydraulicLiters: consumables.map((row) => row.hydraulicLiters),
    brakeAdjustments: consumables.map((row) => row.brakeAdjustments),
    lightAdjustments: consumables.map((row) => row.lightAdjustments)
  };

  if (!consumablesChart) {
    buildConsumablesChart(cLabels, rowData);
  } else {
    consumablesChart.data.labels = cLabels;
    consumablesChart.data.datasets[0].data = rowData.oilLiters;
    consumablesChart.data.datasets[1].data = rowData.coolantLiters;
    consumablesChart.data.datasets[2].data = rowData.hydraulicLiters;
    consumablesChart.data.datasets[3].data = rowData.brakeAdjustments;
    consumablesChart.data.datasets[4].data = rowData.lightAdjustments;
    consumablesChart.update();
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const payload = {
    unitId: formData.get("unitId"),
    client: formData.get("client"),
    operator: formData.get("operator"),
    oilLiters: Number(formData.get("oilLiters") || 0),
    coolantLiters: Number(formData.get("coolantLiters") || 0),
    hydraulicLiters: Number(formData.get("hydraulicLiters") || 0),
    brakeAdjustment: formData.get("brakeAdjustment") === "on",
    lightAdjustment: formData.get("lightAdjustment") === "on"
  };

  try {
    statusText.textContent = "Guardando...";
    const response = await fetch("/api/inspections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.error || "No se pudo guardar la inspeccion.");
    }

    statusText.textContent = `Inspeccion #${json.id} guardada correctamente.`;
    form.reset();
    form.oilLiters.value = 0;
    form.coolantLiters.value = 0;
    form.hydraulicLiters.value = 0;
    await refreshCharts();
  } catch (error) {
    statusText.textContent = error.message;
  }
});

refreshCharts();
