/**
 * main.js
 * Application state, navigation, matrix editing, validation, and event bindings.
 */

const AppState = {
  numProcesses: 5,
  numResources: 3,
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2]
  ],
  maximum: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3]
  ],
  available: [3, 3, 2],
  simResult: null,
  currentStepIndex: -1,
  autoPlayTimer: null
};

const SECTION_TITLES = {
  dashboard: "System Overview",
  configuration: "Process & Resource Configuration",
  matrices: "Resource Allocation Matrices",
  simulation: "Algorithm Simulation",
  visualization: "Graphical Visualization",
  request: "Resource Request Simulator",
  learning: "Learning Guide"
};

function showAlert(message) {
  const banner = document.getElementById("alertBanner");
  if (!message) {
    banner.classList.add("hidden");
    banner.textContent = "";
    return;
  }
  banner.textContent = message;
  banner.classList.remove("hidden");
}

function switchSection(sectionKey) {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionKey);
  });
  document.querySelectorAll(".content-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `section-${sectionKey}`);
  });
  document.getElementById("pageHeading").textContent = SECTION_TITLES[sectionKey] || "Simulator";
}

function getResourceLabels() {
  return Array.from({ length: AppState.numResources }, (_, j) => String.fromCharCode(65 + j));
}

function resizeMatrices(newP, newR) {
  const oldAlloc = AppState.allocation;
  const oldMax = AppState.maximum;
  const oldAvail = AppState.available;

  AppState.numProcesses = newP;
  AppState.numResources = newR;

  AppState.allocation = Array.from({ length: newP }, (_, i) =>
    Array.from({ length: newR }, (_, j) => (oldAlloc[i] && oldAlloc[i][j] !== undefined ? oldAlloc[i][j] : 0))
  );
  AppState.maximum = Array.from({ length: newP }, (_, i) =>
    Array.from({ length: newR }, (_, j) => (oldMax[i] && oldMax[i][j] !== undefined ? oldMax[i][j] : 0))
  );
  AppState.available = Array.from({ length: newR }, (_, j) => (oldAvail[j] !== undefined ? oldAvail[j] : 0));

  resetSimulationState();
  renderAll();
}

const SAMPLE_DATASETS = [
  {
    name: "Sample 1 (Safe)",
    totalResources: [10, 5, 7],
    allocation: [
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 2],
      [2, 1, 1],
      [0, 0, 2]
    ],
    maximum: [
      [7, 5, 3],
      [3, 2, 2],
      [9, 0, 2],
      [2, 2, 2],
      [4, 3, 3]
    ]
  },
  {
    name: "Sample 2 (Safe)",
    totalResources: [8, 8, 5],
    allocation: [
      [1, 1, 1],
      [2, 1, 1],
      [1, 2, 1],
      [2, 0, 1]
    ],
    maximum: [
      [3, 3, 2],
      [4, 3, 2],
      [2, 4, 2],
      [3, 2, 2]
    ]
  },
  {
    name: "Sample 3 (Safe)",
    totalResources: [14, 9, 11],
    allocation: [
      [1, 2, 1],
      [2, 1, 2],
      [1, 1, 1],
      [2, 1, 1],
      [1, 1, 2],
      [2, 1, 1]
    ],
    maximum: [
      [4, 4, 3],
      [5, 3, 4],
      [3, 2, 3],
      [6, 3, 2],
      [4, 3, 4],
      [3, 2, 2]
    ]
  },
  {
    name: "Sample 4 (Unsafe)",
    totalResources: [7, 7, 7],
    allocation: [
      [2, 1, 1],
      [1, 2, 1],
      [2, 1, 0],
      [1, 0, 1]
    ],
    maximum: [
      [6, 5, 6],
      [5, 6, 6],
      [6, 5, 5],
      [5, 4, 6]
    ]
  },
  {
    name: "Sample 5 (Safe)",
    totalResources: [11, 7, 8],
    allocation: [
      [1, 1, 1],
      [2, 1, 1],
      [1, 2, 2],
      [2, 1, 1],
      [1, 1, 1]
    ],
    maximum: [
      [4, 2, 3],
      [3, 2, 2],
      [5, 3, 3],
      [4, 2, 2],
      [3, 2, 2]
    ]
  }
];

let currentSampleIndex = 0;

function computeAvailableFromTotal(totalResources, allocation) {
  return totalResources.map((total, j) => {
    const allocatedSum = allocation.reduce((sum, row) => sum + row[j], 0);
    return total - allocatedSum;
  });
}

function loadSampleByIndex(index) {
  const sample = SAMPLE_DATASETS[index % SAMPLE_DATASETS.length];
  currentSampleIndex = index % SAMPLE_DATASETS.length;

  AppState.numProcesses = sample.allocation.length;
  AppState.numResources = sample.totalResources.length;
  AppState.allocation = sample.allocation.map((row) => [...row]);
  AppState.maximum = sample.maximum.map((row) => [...row]);
  AppState.available = computeAvailableFromTotal(sample.totalResources, sample.allocation);

  const selectEl = document.getElementById("sampleSelect");
  if (selectEl) {
    selectEl.value = String(currentSampleIndex);
  }

  showAlert(null);
  resetSimulationState();
  renderAll();
}

function loadSampleData() {
  const nextIndex = (currentSampleIndex + 1) % SAMPLE_DATASETS.length;
  loadSampleByIndex(nextIndex);
}

function resetAllData() {
  AppState.allocation = Array.from({ length: AppState.numProcesses }, () =>
    new Array(AppState.numResources).fill(0)
  );
  AppState.maximum = Array.from({ length: AppState.numProcesses }, () =>
    new Array(AppState.numResources).fill(0)
  );
  AppState.available = new Array(AppState.numResources).fill(0);
  showAlert(null);
  resetSimulationState();
  renderAll();
}

function renderConfigurationLabels() {
  document.getElementById("numProcessesInput").value = AppState.numProcesses;
  document.getElementById("numResourcesInput").value = AppState.numResources;

  const pList = document.getElementById("processLabelsList");
  pList.innerHTML = Array.from({ length: AppState.numProcesses }, (_, i) => `<span class="tag">P${i}</span>`).join("");

  const rList = document.getElementById("resourceLabelsList");
  rList.innerHTML = getResourceLabels().map((r) => `<span class="tag">${r}</span>`).join("");
}

function renderAvailableInputs() {
  const container = document.getElementById("availableVectorContainer");
  const labels = getResourceLabels();
  container.innerHTML = labels
    .map(
      (label, j) => `
      <div class="vector-field">
        <span>${label}</span>
        <input type="number" min="0" value="${AppState.available[j]}" data-avail-idx="${j}" />
      </div>
    `
    )
    .join("");

  container.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", (e) => {
      const idx = Number(e.target.dataset.availIdx);
      const val = parseInt(e.target.value, 10);
      if (isNaN(val) || val < 0) {
        e.target.value = AppState.available[idx];
        showAlert("Available resources cannot be negative.");
        return;
      }
      AppState.available[idx] = val;
      showAlert(null);
      updateDashboardMetrics();
    });
  });
}

function renderMatrixTable(containerId, matrix, matrixType, editable) {
  const wrap = document.getElementById(containerId);
  const labels = getResourceLabels();

  const headerCells = labels.map((r) => `<th>${r}</th>`).join("");
  const rows = matrix
    .map((row, i) => {
      const cells = row
        .map((val, j) => {
          if (!editable) {
            return `<td>${val}</td>`;
          }
          const invalid = matrixType === "allocation" && val > AppState.maximum[i][j] ? "invalid" : "";
          return `<td><input type="number" min="0" class="${invalid}" value="${val}" data-matrix="${matrixType}" data-row="${i}" data-col="${j}" /></td>`;
        })
        .join("");
      return `<tr><td class="row-label">P${i}</td>${cells}</tr>`;
    })
    .join("");

  wrap.innerHTML = `
    <table class="matrix-table">
      <thead><tr><th>Proc</th>${headerCells}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  if (editable) {
    wrap.querySelectorAll("input").forEach((input) => {
      input.addEventListener("change", handleMatrixInputChange);
    });
  }
}

function handleMatrixInputChange(e) {
  const { matrix, row, col } = e.target.dataset;
  const i = Number(row);
  const j = Number(col);
  const val = parseInt(e.target.value, 10);

  if (isNaN(val) || val < 0) {
    e.target.value = AppState[matrix][i][j];
    showAlert("Matrix values must be non-negative integers.");
    return;
  }

  AppState[matrix][i][j] = val;

  if (AppState.allocation[i][j] > AppState.maximum[i][j]) {
    showAlert(`Warning: Allocation (${AppState.allocation[i][j]}) exceeds Maximum (${AppState.maximum[i][j]}) at P${i}, ${String.fromCharCode(65 + j)}.`);
  } else {
    showAlert(null);
  }

  renderMatrices();
  renderVisualizationCurrent();
}

function renderMatrices() {
  renderAvailableInputs();
  renderMatrixTable("allocationTableWrap", AppState.allocation, "allocation", true);
  renderMatrixTable("maximumTableWrap", AppState.maximum, "maximum", true);
  const need = BankersSimulation.calculateNeed(AppState.allocation, AppState.maximum);
  renderMatrixTable("needTableWrap", need, "need", false);
}

function renderRequestForm() {
  const select = document.getElementById("requestProcessSelect");
  select.innerHTML = Array.from({ length: AppState.numProcesses }, (_, i) => `<option value="${i}">P${i}</option>`).join("");

  const vecContainer = document.getElementById("requestVectorInputs");
  vecContainer.innerHTML = getResourceLabels()
    .map(
      (label, j) => `
      <div class="vector-field">
        <span>${label}</span>
        <input type="number" min="0" value="0" data-req-idx="${j}" />
      </div>
    `
    )
    .join("");
}

function updateDashboardMetrics() {
  document.getElementById("dashProcesses").textContent = AppState.numProcesses;
  document.getElementById("dashProcessRange").textContent = `P0 – P${AppState.numProcesses - 1}`;
  document.getElementById("dashResources").textContent = AppState.numResources;
  document.getElementById("dashResourceNames").textContent = getResourceLabels().join(", ");
  document.getElementById("dashAvailable").textContent = `[${AppState.available.join(", ")}]`;

  const statusCard = document.getElementById("dashStatusCard");
  const statusEl = document.getElementById("dashStatus");
  const metaEl = document.getElementById("dashStatusMeta");
  const summaryBox = document.getElementById("lastSimulationBox");

  statusCard.classList.remove("safe", "unsafe");

  if (!AppState.simResult) {
    statusEl.textContent = "Not Run";
    metaEl.textContent = "Run simulation to verify";
    return;
  }

  if (AppState.simResult.isSafe) {
    statusCard.classList.add("safe");
    statusEl.textContent = "SAFE";
    metaEl.textContent = `Sequence: <${AppState.simResult.safeSequence.join(", ")}>`;
    summaryBox.innerHTML = `
      <p><strong>Status:</strong> <span style="color:var(--safe);font-weight:700;">SAFE STATE</span></p>
      <p><strong>Safe Sequence:</strong> <code>&lt;${AppState.simResult.safeSequence.join(", ")}&gt;</code></p>
      <p><strong>Final Work Vector:</strong> <code>[${AppState.simResult.finalWork.join(", ")}]</code></p>
    `;
  } else {
    statusCard.classList.add("unsafe");
    statusEl.textContent = "UNSAFE";
    metaEl.textContent = "Deadlock is possible";
    summaryBox.innerHTML = `
      <p><strong>Status:</strong> <span style="color:var(--unsafe);font-weight:700;">UNSAFE STATE</span></p>
      <p><strong>Completed Before Stall:</strong> <code>${AppState.simResult.safeSequence.length ? `<${AppState.simResult.safeSequence.join(", ")}>` : "None"}</code></p>
    `;
  }
}

const API_BASE = "http://localhost:5000/api";
let backendOnline = false;

async function checkBackendHealth() {
  const pill = document.getElementById("backendStatusPill");
  const text = document.getElementById("backendStatusText");
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (res.ok) {
      backendOnline = true;
      pill.classList.add("online");
      text.textContent = "Backend Connected";
      return;
    }
  } catch (_) {
    // Fallback to local frontend mode
  }
  backendOnline = false;
  pill.classList.remove("online");
  text.textContent = "Frontend Mode (Local)";
}

async function executeSimulation() {
  let result;
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          allocation: AppState.allocation,
          maximum: AppState.maximum,
          available: AppState.available
        })
      });
      result = await res.json();
      if (!res.ok) {
        showAlert(result.error || "Simulation failed on server.");
        return;
      }
    } catch (_) {
      result = BankersSimulation.runSafetyAlgorithm(
        AppState.allocation,
        AppState.maximum,
        AppState.available
      );
    }
  } else {
    result = BankersSimulation.runSafetyAlgorithm(
      AppState.allocation,
      AppState.maximum,
      AppState.available
    );
  }

  if (result.error) {
    showAlert(result.error);
    return;
  }

  showAlert(null);
  AppState.simResult = result;
  AppState.currentStepIndex = result.steps.length - 1;
  updatePlaybackControls();
  renderSimulationView();
  renderVisualizationCurrent();
  updateDashboardMetrics();
}

function resetSimulationState() {
  stopAutoPlay();
  AppState.simResult = null;
  AppState.currentStepIndex = -1;
  updatePlaybackControls();
  renderSimulationView();
  renderVisualizationCurrent();
  updateDashboardMetrics();
}

function updatePlaybackControls() {
  const hasSim = Boolean(AppState.simResult && AppState.simResult.steps.length);
  document.getElementById("prevStepBtn").disabled = !hasSim || AppState.currentStepIndex <= 0;
  document.getElementById("nextStepBtn").disabled =
    !hasSim || AppState.currentStepIndex >= AppState.simResult.steps.length - 1;
  document.getElementById("autoPlayBtn").disabled = !hasSim;
}

function renderSimulationView() {
  if (!AppState.simResult) {
    BankersVisualization.renderStepInspector(null);
    BankersVisualization.renderSimulationLog([], -1);
    return;
  }
  const step = AppState.simResult.steps[AppState.currentStepIndex];
  BankersVisualization.renderStepInspector(step);
  BankersVisualization.renderSimulationLog(AppState.simResult.steps, AppState.currentStepIndex);
}

function renderVisualizationCurrent() {
  const need = BankersSimulation.calculateNeed(AppState.allocation, AppState.maximum);
  const step =
    AppState.simResult && AppState.currentStepIndex >= 0
      ? AppState.simResult.steps[AppState.currentStepIndex]
      : null;

  BankersVisualization.renderSequenceBanner(step, AppState.simResult ? AppState.simResult.isSafe : false);
  BankersVisualization.renderProcessCards(AppState.allocation, AppState.maximum, need, step);
}

function stopAutoPlay() {
  if (AppState.autoPlayTimer) {
    clearInterval(AppState.autoPlayTimer);
    AppState.autoPlayTimer = null;
    document.getElementById("autoPlayBtn").textContent = "Auto Play";
  }
}

function toggleAutoPlay() {
  if (AppState.autoPlayTimer) {
    stopAutoPlay();
    return;
  }
  if (!AppState.simResult) return;

  if (AppState.currentStepIndex >= AppState.simResult.steps.length - 1) {
    AppState.currentStepIndex = 0;
  }

  document.getElementById("autoPlayBtn").textContent = "Pause";
  AppState.autoPlayTimer = setInterval(() => {
    if (AppState.currentStepIndex < AppState.simResult.steps.length - 1) {
      AppState.currentStepIndex++;
      updatePlaybackControls();
      renderSimulationView();
      renderVisualizationCurrent();
    } else {
      stopAutoPlay();
    }
  }, 900);
}

function renderAll() {
  renderConfigurationLabels();
  renderMatrices();
  renderRequestForm();
  updateDashboardMetrics();
  renderSimulationView();
  renderVisualizationCurrent();
}

document.addEventListener("DOMContentLoaded", () => {
  // Navigation
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchSection(btn.dataset.section));
  });

  // Top Masthead Actions
  document.getElementById("sampleSelect").addEventListener("change", (e) => {
    loadSampleByIndex(parseInt(e.target.value, 10) || 0);
  });
  document.getElementById("loadSampleBtn").addEventListener("click", loadSampleData);
  document.getElementById("resetAllBtn").addEventListener("click", resetAllData);
  document.getElementById("quickRunBtn").addEventListener("click", () => {
    executeSimulation();
    switchSection("simulation");
  });

  // Configuration Controls
  document.getElementById("applyDimensionsBtn").addEventListener("click", () => {
    const p = Math.min(10, Math.max(1, parseInt(document.getElementById("numProcessesInput").value, 10) || 1));
    const r = Math.min(6, Math.max(1, parseInt(document.getElementById("numResourcesInput").value, 10) || 1));
    resizeMatrices(p, r);
  });
  document.getElementById("addProcessBtn").addEventListener("click", () => {
    if (AppState.numProcesses < 10) resizeMatrices(AppState.numProcesses + 1, AppState.numResources);
  });
  document.getElementById("removeProcessBtn").addEventListener("click", () => {
    if (AppState.numProcesses > 1) resizeMatrices(AppState.numProcesses - 1, AppState.numResources);
  });
  document.getElementById("addResourceBtn").addEventListener("click", () => {
    if (AppState.numResources < 6) resizeMatrices(AppState.numProcesses, AppState.numResources + 1);
  });
  document.getElementById("removeResourceBtn").addEventListener("click", () => {
    if (AppState.numResources > 1) resizeMatrices(AppState.numProcesses, AppState.numResources - 1);
  });

  // Simulation Playback
  document.getElementById("execAlgoBtn").addEventListener("click", executeSimulation);
  document.getElementById("resetSimBtn").addEventListener("click", resetSimulationState);
  document.getElementById("prevStepBtn").addEventListener("click", () => {
    if (AppState.currentStepIndex > 0) {
      AppState.currentStepIndex--;
      updatePlaybackControls();
      renderSimulationView();
      renderVisualizationCurrent();
    }
  });
  document.getElementById("nextStepBtn").addEventListener("click", () => {
    if (AppState.simResult && AppState.currentStepIndex < AppState.simResult.steps.length - 1) {
      AppState.currentStepIndex++;
      updatePlaybackControls();
      renderSimulationView();
      renderVisualizationCurrent();
    }
  });
  document.getElementById("autoPlayBtn").addEventListener("click", toggleAutoPlay);

  // Resource Request Form
  document.getElementById("resourceRequestForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const procIdx = parseInt(document.getElementById("requestProcessSelect").value, 10);
    const reqInputs = Array.from(document.querySelectorAll("#requestVectorInputs input"));
    const request = reqInputs.map((inp) => parseInt(inp.value, 10) || 0);

    let res;
    if (backendOnline) {
      try {
        const apiRes = await fetch(`${API_BASE}/request`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            processIndex: procIdx,
            request,
            allocation: AppState.allocation,
            maximum: AppState.maximum,
            available: AppState.available
          })
        });
        res = await apiRes.json();
      } catch (_) {
        res = BankersSimulation.evaluateResourceRequest(
          procIdx,
          request,
          AppState.allocation,
          AppState.maximum,
          AppState.available
        );
      }
    } else {
      res = BankersSimulation.evaluateResourceRequest(
        procIdx,
        request,
        AppState.allocation,
        AppState.maximum,
        AppState.available
      );
    }

    const resultBox = document.getElementById("requestResultBox");
    if (res.granted) {
      AppState.allocation = res.newAllocation;
      AppState.available = res.newAvailable;
      renderAll();
      resultBox.innerHTML = `
        <p><strong style="color:var(--safe);">REQUEST GRANTED</strong></p>
        <p>${res.reason}</p>
      `;
    } else {
      resultBox.innerHTML = `
        <p><strong style="color:var(--unsafe);">REQUEST REJECTED</strong></p>
        <p>${res.reason}</p>
      `;
    }
  });

  checkBackendHealth();
  renderAll();
});

