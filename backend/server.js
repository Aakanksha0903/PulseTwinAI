const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// In-memory store for latest patient readings
let patientHistory = [];

// ─── Risk Scoring Logic ───────────────────────────────────────────────────────

function computeRiskScore(vitals) {
  const { heartRate, systolic, diastolic, spo2, temperature, respiratoryRate } = vitals;
  let score = 0;
  const flags = [];

  // Heart Rate (normal: 60–100 bpm)
  if (heartRate > 130) { score += 25; flags.push("Severe tachycardia (HR > 130)"); }
  else if (heartRate > 100) { score += 12; flags.push("Tachycardia (HR > 100)"); }
  else if (heartRate < 50) { score += 20; flags.push("Severe bradycardia (HR < 50)"); }
  else if (heartRate < 60) { score += 8; flags.push("Bradycardia (HR < 60)"); }

  // SpO2 (normal: 95–100%)
  if (spo2 < 85) { score += 35; flags.push("Critical hypoxia (SpO2 < 85%)"); }
  else if (spo2 < 90) { score += 25; flags.push("Severe hypoxia (SpO2 < 90%)"); }
  else if (spo2 < 94) { score += 12; flags.push("Mild hypoxia (SpO2 < 94%)"); }

  // Blood Pressure – Systolic (normal: 90–140 mmHg)
  if (systolic > 180) { score += 20; flags.push("Hypertensive crisis (SBP > 180)"); }
  else if (systolic > 160) { score += 12; flags.push("Stage 2 hypertension"); }
  else if (systolic < 80) { score += 25; flags.push("Severe hypotension (SBP < 80)"); }
  else if (systolic < 90) { score += 15; flags.push("Hypotension (SBP < 90)"); }

  // Blood Pressure – Diastolic (normal: 60–90 mmHg)
  if (diastolic > 110) { score += 10; flags.push("Elevated diastolic pressure"); }
  else if (diastolic < 50) { score += 10; flags.push("Low diastolic pressure"); }

  // Temperature (normal: 36.1–37.2 °C)
  if (temperature > 39.5) { score += 15; flags.push("High fever (> 39.5°C)"); }
  else if (temperature > 38.5) { score += 8; flags.push("Fever (> 38.5°C)"); }
  else if (temperature < 35) { score += 20; flags.push("Severe hypothermia (< 35°C)"); }
  else if (temperature < 36) { score += 8; flags.push("Mild hypothermia"); }

  // Respiratory Rate (normal: 12–20 breaths/min)
  if (respiratoryRate > 30) { score += 15; flags.push("Severe tachypnea (RR > 30)"); }
  else if (respiratoryRate > 24) { score += 8; flags.push("Tachypnea (RR > 24)"); }
  else if (respiratoryRate < 8) { score += 20; flags.push("Bradypnea (RR < 8)"); }
  else if (respiratoryRate < 12) { score += 8; flags.push("Slow respiratory rate"); }

  const finalScore = Math.min(100, score);

  let status, explanation, color;
  if (finalScore >= 60) {
    status = "Critical";
    color = "red";
    explanation = flags.length
      ? `Critical risk detected. Immediate intervention required. Key concerns: ${flags.slice(0, 3).join("; ")}.`
      : "Critical vital sign pattern detected. Immediate clinical review required.";
  } else if (finalScore >= 30) {
    status = "Warning";
    color = "yellow";
    explanation = flags.length
      ? `Elevated risk profile. Close monitoring advised. Abnormalities: ${flags.slice(0, 3).join("; ")}.`
      : "Some vital signs outside normal range. Increased monitoring recommended.";
  } else {
    status = "Stable";
    color = "green";
    explanation = flags.length
      ? `Patient is largely stable. Minor deviation noted: ${flags[0]}.`
      : "All vital signs within acceptable ranges. Continue routine monitoring.";
  }

  return { riskScore: finalScore, status, color, explanation, flags };
}

// ─── Clinical Note Generator ──────────────────────────────────────────────────

function generateClinicalNote(rawText) {
  if (!rawText || rawText.trim().length < 5) {
    return {
      patientCondition: "Insufficient voice input to assess condition.",
      observations: "No observations recorded.",
      suggestedAction: "Please repeat voice input with clinical details.",
    };
  }

  const text = rawText.toLowerCase();

  // Extract condition keywords
  const conditionKeywords = [
    "stable", "critical", "deteriorating", "improving", "unresponsive",
    "conscious", "unconscious", "alert", "confused", "distressed", "comfortable",
  ];
  const foundCondition = conditionKeywords.find((k) => text.includes(k));
  const patientCondition = foundCondition
    ? `Patient appears ${foundCondition}. ${extractSentenceWith(rawText, foundCondition)}`
    : "Patient condition: " + capitalizeFirst(rawText.split(/[.,]/)[0].trim()) + ".";

  // Extract vitals / observations mentioned
  const observationHints = [];
  const vitalMap = {
    "heart rate": /heart rate[^.,]*/i,
    "blood pressure": /blood pressure[^.,]*/i,
    "oxygen": /oxygen[^.,]*/i,
    "spo2": /spo2[^.,]*/i,
    "temperature": /temperature[^.,]*/i,
    "breathing": /breath[^.,]*/i,
    "respiratory": /respiratory[^.,]*/i,
    "pulse": /pulse[^.,]*/i,
  };

  for (const [key, regex] of Object.entries(vitalMap)) {
    if (text.includes(key)) {
      const match = rawText.match(regex);
      if (match) observationHints.push(capitalizeFirst(match[0].trim()));
    }
  }

  const observations =
    observationHints.length > 0
      ? observationHints.join(". ") + "."
      : "General clinical observations noted. " + capitalizeFirst(rawText.slice(0, 120)).trim() + (rawText.length > 120 ? "..." : "");

  // Suggested action based on keywords
  let suggestedAction = "Continue monitoring vitals. Follow standard ICU protocol.";
  if (text.includes("medication") || text.includes("drug") || text.includes("administer")) {
    suggestedAction = "Review and administer prescribed medications per physician order. Monitor for adverse reactions.";
  } else if (text.includes("intubat") || text.includes("ventilat") || text.includes("airway")) {
    suggestedAction = "Prepare for airway management. Alert respiratory team. Ensure crash cart availability.";
  } else if (text.includes("transfer") || text.includes("consult")) {
    suggestedAction = "Arrange specialist consult or patient transfer as indicated. Notify attending physician.";
  } else if (text.includes("critical") || text.includes("deterior") || text.includes("emergency")) {
    suggestedAction = "Immediate physician review required. Activate rapid response protocol. Reassess vitals every 15 minutes.";
  } else if (text.includes("stable") || text.includes("improving")) {
    suggestedAction = "Maintain current treatment plan. Reassess in 4 hours. Update family if appropriate.";
  }

  return { patientCondition, observations, suggestedAction };
}

function extractSentenceWith(text, keyword) {
  const sentences = text.split(/[.!?]/);
  const match = sentences.find((s) => s.toLowerCase().includes(keyword));
  return match ? capitalizeFirst(match.trim()) + "." : "";
}

function capitalizeFirst(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ─── API Routes ───────────────────────────────────────────────────────────────

app.post("/api/predict", (req, res) => {
  const { heartRate, systolic, diastolic, spo2, temperature, respiratoryRate } = req.body;

  // Validate inputs
  const fields = { heartRate, systolic, diastolic, spo2, temperature, respiratoryRate };
  for (const [key, val] of Object.entries(fields)) {
    if (val === undefined || val === null || isNaN(Number(val))) {
      return res.status(400).json({ error: `Missing or invalid field: ${key}` });
    }
  }

  const vitals = {
    heartRate: Number(heartRate),
    systolic: Number(systolic),
    diastolic: Number(diastolic),
    spo2: Number(spo2),
    temperature: Number(temperature),
    respiratoryRate: Number(respiratoryRate),
  };

  const result = computeRiskScore(vitals);
  const entry = { timestamp: new Date().toISOString(), vitals, ...result };
  patientHistory.unshift(entry);
  if (patientHistory.length > 20) patientHistory.pop();

  res.json(entry);
});

app.post("/api/summarize", (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: "No text provided" });

  const note = generateClinicalNote(text);
  res.json({
    timestamp: new Date().toISOString(),
    rawInput: text,
    structuredNote: note,
  });
});

app.get("/api/history", (req, res) => {
  res.json(patientHistory.slice(0, 10));
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "PulseTwin AI Backend", uptime: process.uptime() });
});

// ─── Start Server ─────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🏥 PulseTwin AI Backend running on http://localhost:${PORT}\n`);
});
