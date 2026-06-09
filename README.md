# 🏥 PulseTwin AI – Digital ICU Twin (MVP)

A hackathon-ready web app simulating an ICU patient digital twin.
Features real-time risk scoring, anomaly detection, and voice-to-clinical-note conversion.

---

## 📁 Project Structure

```
PulseTwin/
├── backend/
│   ├── server.js          # Express API server
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html     # Tailwind CDN + custom styles
│   ├── src/
│   │   ├── App.js         # Main layout + state management
│   │   ├── index.js       # React entry point
│   │   └── components/
│   │       ├── VitalsForm.js      # ICU input form
│   │       ├── RiskDisplay.js     # Risk meter + status badge
│   │       ├── VoiceRecorder.js   # Web Speech API integration
│   │       └── ClinicalNote.js    # Structured note output
│   └── package.json
└── README.md
```

---

## 🚀 Installation & Run

### Prerequisites
- Node.js ≥ 16
- npm ≥ 8

### Step 1 – Install backend dependencies
```bash
cd PulseTwin/backend
npm install
```

### Step 2 – Install frontend dependencies
```bash
cd PulseTwin/frontend
npm install
```

### Step 3 – Start the backend (Terminal 1)
```bash
cd PulseTwin/backend
npm start
# → Running on http://localhost:4000
```

### Step 4 – Start the frontend (Terminal 2)
```bash
cd PulseTwin/frontend
npm start
# → Opens http://localhost:3000
```

> The frontend proxies `/api/*` calls to `localhost:4000` automatically (via `"proxy"` in package.json).

---

## 🔌 API Reference

### `POST /api/predict`
Accepts ICU vitals and returns a risk score.

**Request:**
```json
{
  "heartRate": 135,
  "systolic": 82,
  "diastolic": 50,
  "spo2": 86,
  "temperature": 39.8,
  "respiratoryRate": 31
}
```

**Response:**
```json
{
  "riskScore": 95,
  "status": "Critical",
  "color": "red",
  "explanation": "Critical risk detected. Immediate intervention required. Key concerns: Severe tachycardia (HR > 130); Severe hypotension (SBP < 90); Critical hypoxia (SpO2 < 85%).",
  "flags": [
    "Severe tachycardia (HR > 130)",
    "Severe hypotension (SBP < 80)",
    "Critical hypoxia (SpO2 < 85%)",
    "High fever (> 39.5°C)",
    "Severe tachypnea (RR > 30)"
  ],
  "timestamp": "2025-01-15T10:42:00.000Z",
  "vitals": { ... }
}
```

---

### `POST /api/summarize`
Converts raw speech text to a structured clinical note.

**Request:**
```json
{
  "text": "Patient is deteriorating, heart rate 135, blood pressure critically low, oxygen saturation dropping. Needs immediate intubation."
}
```

**Response:**
```json
{
  "timestamp": "2025-01-15T10:43:00.000Z",
  "rawInput": "Patient is deteriorating...",
  "structuredNote": {
    "patientCondition": "Patient appears deteriorating. Patient is deteriorating, heart rate 135.",
    "observations": "Heart rate 135. Blood pressure critically low. Oxygen saturation dropping.",
    "suggestedAction": "Prepare for airway management. Alert respiratory team. Ensure crash cart availability."
  }
}
```

---

### `GET /api/history`
Returns last 10 risk assessments (in-memory, resets on server restart).

### `GET /api/health`
Health check endpoint.

---

## 🎛 UI Quick Start

1. **Preset buttons** (top right of monitor strip): Load Stable / Warning / Critical sample values instantly
2. **Vitals form**: Fill all 6 fields and click "Run Risk Analysis"
3. **Risk meter**: Circular gauge shows 0–100 score; badge shows Stable/Warning/Critical
4. **Voice recording**: Click "Start Recording", speak clinical observations, click "Stop Recording"
5. **Generate note**: Click "⬆ Generate Clinical Note" to structure the transcript

---

## 🧮 Risk Scoring Logic

| Vital | Condition | Score Impact |
|-------|-----------|-------------|
| Heart Rate | > 130 bpm | +25 |
| Heart Rate | 100–130 bpm | +12 |
| Heart Rate | < 50 bpm | +20 |
| SpO₂ | < 85% | +35 |
| SpO₂ | 85–89% | +25 |
| SpO₂ | 90–93% | +12 |
| Systolic BP | > 180 mmHg | +20 |
| Systolic BP | < 80 mmHg | +25 |
| Temperature | > 39.5°C | +15 |
| Temperature | < 35°C | +20 |
| Resp Rate | > 30 br/min | +15 |
| Resp Rate | < 8 br/min | +20 |

**Status thresholds:** Stable (0–29) · Warning (30–59) · Critical (60–100)

---

## ⚠️ Disclaimer
This is a prototype for demonstration purposes only. Not intended for actual clinical use.
