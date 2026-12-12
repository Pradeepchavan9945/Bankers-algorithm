/**
 * simulation.js
 * Core Banker's Algorithm logic for Phase 1 (in-memory frontend simulation).
 * Calculates Need = Maximum - Allocation, runs the Safety Algorithm with
 * step-by-step trace, and evaluates Resource Requests.
 */

const BankersSimulation = (() => {
  /**
   * Calculate Need matrix: Need[i][j] = Maximum[i][j] - Allocation[i][j]
   */
  function calculateNeed(allocation, maximum) {
    return maximum.map((maxRow, i) =>
      maxRow.map((maxVal, j) => maxVal - allocation[i][j])
    );
  }

  /**
   * Validate all matrices and available vector.
   * Returns { valid: boolean, error: string | null }
   */
  function validateInputs(allocation, maximum, available) {
    if (!allocation.length || !available.length) {
      return { valid: false, error: "Processes and resources must be at least 1." };
    }

    for (let j = 0; j < available.length; j++) {
      if (!Number.isInteger(available[j]) || available[j] < 0) {
        return {
          valid: false,
          error: `Available resource ${String.fromCharCode(65 + j)} must be a non-negative integer.`
        };
      }
    }

    for (let i = 0; i < allocation.length; i++) {
      for (let j = 0; j < available.length; j++) {
        const alloc = allocation[i][j];
        const max = maximum[i][j];
        if (!Number.isInteger(alloc) || alloc < 0 || !Number.isInteger(max) || max < 0) {
          return {
            valid: false,
            error: `Negative or non-integer value at P${i}, Resource ${String.fromCharCode(65 + j)}.`
          };
        }
        if (alloc > max) {
          return {
            valid: false,
            error: `Allocation (${alloc}) cannot exceed Maximum (${max}) for P${i}, Resource ${String.fromCharCode(65 + j)}.`
          };
        }
      }
    }

    return { valid: true, error: null };
  }

  /**
   * Execute Banker's Safety Algorithm and record every step for playback.
   */
  function runSafetyAlgorithm(allocation, maximum, available) {
    const validation = validateInputs(allocation, maximum, available);
    if (!validation.valid) {
      return { error: validation.error };
    }

    const n = allocation.length;
    const m = available.length;
    const need = calculateNeed(allocation, maximum);
    const work = [...available];
    const finish = new Array(n).fill(false);
    const safeSequence = [];
    const steps = [];

    // Initial state snapshot
    steps.push({
      stepNumber: 0,
      type: "INIT",
      processIndex: null,
      workBefore: [...work],
      workAfter: [...work],
      needVector: null,
      released: null,
      finish: [...finish],
      safeSequence: [],
      message: `Initialized Work = [${work.join(", ")}]. All ${n} processes marked unfinished.`
    });

    let progress = true;
    while (safeSequence.length < n && progress) {
      progress = false;

      for (let i = 0; i < n; i++) {
        if (finish[i]) continue;

        // Check if Need[i] <= Work
        const canRun = need[i].every((needVal, j) => needVal <= work[j]);

        if (canRun) {
          const workBefore = [...work];
          for (let j = 0; j < m; j++) {
            work[j] += allocation[i][j];
          }
          finish[i] = true;
          safeSequence.push(`P${i}`);
          progress = true;

          steps.push({
            stepNumber: steps.length,
            type: "EXECUTE",
            processIndex: i,
            workBefore,
            workAfter: [...work],
            needVector: [...need[i]],
            released: [...allocation[i]],
            finish: [...finish],
            safeSequence: [...safeSequence],
            message: `P${i} executed (Need [${need[i].join(", ")}] <= Work [${workBefore.join(", ")}]). Released [${allocation[i].join(", ")}], Work updated to [${work.join(", ")}].`
          });
        }
      }
    }

    const isSafe = safeSequence.length === n;

    steps.push({
      stepNumber: steps.length,
      type: isSafe ? "SAFE" : "UNSAFE",
      processIndex: null,
      workBefore: [...work],
      workAfter: [...work],
      needVector: null,
      released: null,
      finish: [...finish],
      safeSequence: [...safeSequence],
      message: isSafe
        ? `SAFE STATE: All processes finished. Safe sequence: <${safeSequence.join(", ")}>.`
        : `UNSAFE STATE: No remaining process can satisfy Need <= Work. Deadlock is possible.`
    });

    return {
      isSafe,
      safeSequence,
      need,
      finalWork: work,
      steps
    };
  }

  /**
   * Evaluate a Resource Request for processIndex.
   */
  function evaluateResourceRequest(processIndex, request, allocation, maximum, available) {
    const validation = validateInputs(allocation, maximum, available);
    if (!validation.valid) {
      return { granted: false, reason: validation.error };
    }

    const need = calculateNeed(allocation, maximum);
    const m = available.length;

    for (let j = 0; j < m; j++) {
      if (!Number.isInteger(request[j]) || request[j] < 0) {
        return { granted: false, reason: "Request values must be non-negative integers." };
      }
      if (request[j] > need[processIndex][j]) {
        return {
          granted: false,
          reason: `Request [${request.join(", ")}] exceeds P${processIndex}'s Need [${need[processIndex].join(", ")}].`
        };
      }
      if (request[j] > available[j]) {
        return {
          granted: false,
          reason: `Request [${request.join(", ")}] exceeds Available [${available.join(", ")}]. P${processIndex} must wait.`
        };
      }
    }

    // Temporarily allocate
    const newAvailable = available.map((val, j) => val - request[j]);
    const newAllocation = allocation.map((row, i) =>
      i === processIndex ? row.map((val, j) => val + request[j]) : [...row]
    );

    const safetyResult = runSafetyAlgorithm(newAllocation, maximum, newAvailable);

    if (safetyResult.isSafe) {
      return {
        granted: true,
        reason: `Request granted! System remains in a SAFE state with sequence <${safetyResult.safeSequence.join(", ")}>.`,
        newAllocation,
        newAvailable,
        newNeed: safetyResult.need,
        safeSequence: safetyResult.safeSequence
      };
    }

    return {
      granted: false,
      reason: `Request rejected! Granting [${request.join(", ")}] to P${processIndex} would lead to an UNSAFE state.`
    };
  }

  return {
    calculateNeed,
    validateInputs,
    runSafetyAlgorithm,
    evaluateResourceRequest
  };
})();

