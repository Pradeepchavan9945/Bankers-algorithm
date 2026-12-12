/**
 * visualization.js
 * Renders simulation steps, execution log, sequence banner, and process cards.
 */

const BankersVisualization = (() => {
  function renderStepInspector(step) {
    const container = document.getElementById("stepInspector");
    if (!step) {
      container.innerHTML = `<p class="muted-text">Click <strong>Execute Algorithm</strong> to generate execution steps.</p>`;
      return;
    }

    const procLabel = step.processIndex !== null ? `P${step.processIndex}` : "—";
    const needStr = step.needVector ? `[${step.needVector.join(", ")}]` : "—";
    const relStr = step.released ? `[${step.released.join(", ")}]` : "—";

    container.innerHTML = `
      <div class="inspector-row"><span>Step</span><code>#${step.stepNumber} (${step.type})</code></div>
      <div class="inspector-row"><span>Active Process</span><code>${procLabel}</code></div>
      <div class="inspector-row"><span>Work Before</span><code>[${step.workBefore.join(", ")}]</code></div>
      <div class="inspector-row"><span>Process Need</span><code>${needStr}</code></div>
      <div class="inspector-row"><span>Resources Released</span><code>${relStr}</code></div>
      <div class="inspector-row"><span>Updated Work</span><code>[${step.workAfter.join(", ")}]</code></div>
      <div class="inspector-row"><span>Safe Sequence</span><code>${step.safeSequence.length ? `<${step.safeSequence.join(", ")}>` : "—"}</code></div>
    `;
  }

  function renderSimulationLog(steps, currentStepIndex) {
    const logEl = document.getElementById("simulationLog");
    if (!steps || !steps.length) {
      logEl.innerHTML = `<p class="muted-text">No steps recorded yet.</p>`;
      return;
    }

    logEl.innerHTML = steps
      .map((step, idx) => {
        const classes = ["log-entry"];
        if (idx === currentStepIndex) classes.push("active-step");
        if (step.type === "SAFE") classes.push("safe-step");
        if (step.type === "UNSAFE") classes.push("unsafe-step");

        return `<div class="${classes.join(" ")}"><strong>Step ${step.stepNumber}:</strong> ${step.message}</div>`;
      })
      .join("");
  }

  function renderSequenceBanner(step, isSafeFinal) {
    const banner = document.getElementById("sequenceBanner");
    if (!step) {
      banner.innerHTML = `<span class="muted-text">Run the simulation to visualize the process execution sequence.</span>`;
      return;
    }

    const seqBadges = step.safeSequence
      .map((p) => `<span class="seq-badge safe">${p}</span>`)
      .join(`<span aria-hidden="true">&rarr;</span>`);

    let statusBadge = "";
    if (step.type === "SAFE") {
      statusBadge = `<span class="seq-badge safe">SAFE STATE</span>`;
    } else if (step.type === "UNSAFE") {
      statusBadge = `<span class="seq-badge unsafe">UNSAFE STATE</span>`;
    }

    banner.innerHTML = `
      ${statusBadge}
      ${seqBadges || `<span class="muted-text">No processes completed yet.</span>`}
    `;
  }

  function renderProcessCards(allocation, maximum, need, step) {
    const grid = document.getElementById("processCardsGrid");
    if (!grid) return;

    grid.innerHTML = allocation
      .map((allocRow, i) => {
        const isCompleted = step ? step.finish[i] : false;
        const isRunning = step && step.processIndex === i;
        const isBlocked = step && step.type === "UNSAFE" && !isCompleted;

        let cardClass = "process-card";
        let statusText = "Waiting";
        if (isRunning) {
          cardClass += " running";
          statusText = "Executing";
        } else if (isCompleted) {
          cardClass += " completed";
          statusText = "Completed";
        } else if (isBlocked) {
          cardClass += " blocked";
          statusText = "Blocked";
        }

        return `
          <article class="${cardClass}">
            <div class="process-card-header">
              <span class="process-card-title">P${i}</span>
              <span class="process-status-pill">${statusText}</span>
            </div>
            <div class="process-card-body">
              <div>Alloc: [${allocRow.join(", ")}]</div>
              <div>Max:   [${maximum[i].join(", ")}]</div>
              <div>Need:  [${need[i].join(", ")}]</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  return {
    renderStepInspector,
    renderSimulationLog,
    renderSequenceBanner,
    renderProcessCards
  };
})();

