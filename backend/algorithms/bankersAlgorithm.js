/**
 * bankersAlgorithm.js
 * Pure JavaScript implementation of Banker's Safety & Resource-Request Algorithms.
 */

function calculateNeed(allocation, maximum) {
  return maximum.map((maxRow, i) =>
    maxRow.map((maxVal, j) => maxVal - allocation[i][j])
  );
}

function validateInputs(allocation, maximum, available) {
  if (!Array.isArray(allocation) || !Array.isArray(maximum) || !Array.isArray(available)) {
    return { valid: false, error: "allocation, maximum, and available must be arrays." };
  }
  if (allocation.length === 0 || available.length === 0 || allocation.length !== maximum.length) {
    return { valid: false, error: "Invalid matrix dimensions." };
  }

  for (let j = 0; j < available.length; j++) {
    if (!Number.isInteger(available[j]) || available[j] < 0) {
      return { valid: false, error: `Available[${j}] must be a non-negative integer.` };
    }
  }

  for (let i = 0; i < allocation.length; i++) {
    if (allocation[i].length !== available.length || maximum[i].length !== available.length) {
      return { valid: false, error: `Row ${i} length does not match resource count.` };
    }
    for (let j = 0; j < available.length; j++) {
      const alloc = allocation[i][j];
      const max = maximum[i][j];
      if (!Number.isInteger(alloc) || alloc < 0 || !Number.isInteger(max) || max < 0) {
        return { valid: false, error: `Negative or non-integer value at P${i}, resource ${j}.` };
      }
      if (alloc > max) {
        return { valid: false, error: `Allocation (${alloc}) exceeds Maximum (${max}) at P${i}, resource ${j}.` };
      }
    }
  }

  return { valid: true, error: null };
}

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

function evaluateResourceRequest(processIndex, request, allocation, maximum, available) {
  const validation = validateInputs(allocation, maximum, available);
  if (!validation.valid) {
    return { granted: false, reason: validation.error };
  }

  if (!Number.isInteger(processIndex) || processIndex < 0 || processIndex >= allocation.length) {
    return { granted: false, reason: "Invalid process index." };
  }

  if (!Array.isArray(request) || request.length !== available.length) {
    return { granted: false, reason: "Request vector length must match resource count." };
  }

  const need = calculateNeed(allocation, maximum);
  for (let j = 0; j < available.length; j++) {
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

module.exports = {
  calculateNeed,
  validateInputs,
  runSafetyAlgorithm,
  evaluateResourceRequest
};

