const router = require("express").Router();
const jwt = require("jsonwebtoken");

const LabAttempt = require("../models/LabAttempt");
const Certificate = require("../models/Certificate");
const remediationEngine = require("../services/remediationEngine");

// Submit lab attempt
router.post("/submit", async (req, res) => {
  try {
    // 1. Verify user
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ message: "No token provided" });

    // Allow a demo token for local MVP/testing: if token === 'demo' treat as demo user
    let user;
    if (token === 'demo') {
      user = { id: 'demo-user' };
    } else {
      user = jwt.verify(token, "secret");
    }

    const { labTitle, metrics, overallSkillScore } = req.body;

    if (!labTitle || overallSkillScore === undefined) {
      return res.status(400).json({ message: "Invalid lab submission" });
    }

    // 2. Determine pass/fail
    const passed = overallSkillScore >= 70;

    // 3. Generate remediation if needed
    const remediation = passed
      ? ["Competency achieved. You may proceed to next labs."]
      : remediationEngine(metrics);

      // 4. For demo users (no valid ObjectId) skip DB writes and return result directly
      if (user && user.id === 'demo-user') {
        return res.json({ passed, overallSkillScore, remediation, demo: true });
      }

      // 5. Save lab attempt
      const attempt = await LabAttempt.create({
        userId: user.id,
        labTitle,
        metrics,
        overallSkillScore,
        remediation,
        passed
      });

      // 6. Issue certificate ONLY if passed
      if (passed) {
        await Certificate.create({
          userId: user.id,
          lab: labTitle,
          certificateId: "BIO-" + Date.now()
        });
      }

    // 6. Return response
    res.json({
      passed,
      overallSkillScore,
      remediation
    });

  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Unauthorized or invalid token" });
  }
});

module.exports = router;
