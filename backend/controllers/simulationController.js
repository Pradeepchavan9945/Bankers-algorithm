const {
  runSafetyAlgorithm,
  evaluateResourceRequest
} = require("../algorithms/bankersAlgorithm");

exports.simulate = (req, res) => {
  const { allocation, maximum, available } = req.body;
  const result = runSafetyAlgorithm(allocation, maximum, available);

  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  return res.json(result);
};

exports.handleRequest = (req, res) => {
  const { processIndex, request, allocation, maximum, available } = req.body;
  const result = evaluateResourceRequest(
    processIndex,
    request,
    allocation,
    maximum,
    available
  );

  if (!result.granted && result.reason && result.reason.startsWith("Invalid")) {
    return res.status(400).json(result);
  }

  return res.json(result);
};

