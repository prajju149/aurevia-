/**
 * Rule-based remediation engine
 * Generates targeted feedback based on skill metrics
 * This is an explainable AI component designed for MVP
 */

function remediationEngine(metrics = {}) {
  const feedback = [];

  if (!metrics || Object.keys(metrics).length === 0) {
    return ["Please review the lab steps carefully before retrying."];
  }

  const {
    accuracy = 0,
    decisionQuality = 0,
    efficiency = 0,
    timeManagement = 0
  } = metrics;

  if (accuracy < 70) {
    feedback.push(
      "Focus on following the correct experimental steps and reducing procedural errors."
    );
  }

  if (decisionQuality < 70) {
    feedback.push(
      "Review decision points such as reagent selection and parameter choices."
    );
  }

  if (efficiency < 70) {
    feedback.push(
      "Try to optimize your workflow and avoid unnecessary steps."
    );
  }

  if (timeManagement < 70) {
    feedback.push(
      "Plan your time better across each stage of the experiment."
    );
  }

  // Fallback feedback
  if (feedback.length === 0) {
    feedback.push(
      "Good performance. You may proceed to advanced labs to further strengthen your skills."
    );
  }

  return feedback;
}

module.exports = remediationEngine;
