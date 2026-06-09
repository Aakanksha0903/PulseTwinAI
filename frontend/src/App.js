import React, { useState } from 'react';
import VitalsForm from './components/VitalsForm';
import RiskDisplay from './components/RiskDisplay';
import VoiceRecorder from './components/VoiceRecorder';
import ClinicalNote from './components/ClinicalNote';

const DEFAULT_VITALS = {
  heartRate: '',
  systolic: '',
  diastolic: '',
  spo2: '',
  temperature: '',
  respiratoryRate: '',
};

export default function App() {
  const [vitals, setVitals] = useState(DEFAULT_VITALS);
  const [riskResult, setRiskResult] = useState(null);
  const [clinicalNote, setClinicalNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 🧠 VITAL PARSER
  const parseVitals = (text) => {
    if (!text) return {};

    const t = text.toLowerCase();
    const v = {};

    const hr = t.match(/(heart rate|hr|pulse)\D*(\d{2,3})/);
    if (hr) v.heartRate = Number(hr[2]);

    const spo2 = t.match(/(spo2|oxygen)\D*(\d{2,3})/);
    if (spo2) v.spo2 = Number(spo2[2]);

    const bp = t.match(/(\d{2,3})\s*(\/|over)\s*(\d{2,3})/);
    if (bp) {
      v.systolic = Number(bp[1]);
      v.diastolic = Number(bp[3]);
    }

    const temp = t.match(/(temp|temperature)\D*(\d{2,3}(\.\d+)?)/);
    if (temp) v.temperature = Number(temp[2]);

    const rr = t.match(/(rr|respiratory)\D*(\d{1,2})/);
    if (rr) v.respiratoryRate = Number(rr[2]);

    return v;
  };

  // 🎤 VOICE INPUT
  const updateFromVoice = (vitalsObj) => {
    if (typeof vitalsObj === 'object') {
      setVitals(prev => ({ ...prev, ...vitalsObj }));
    }
  };

  // ⌨️ MANUAL INPUT
  const handleChange = (key, val) => {
    const parsed = parseVitals(val);

    setVitals(prev => ({
      ...prev,
      [key]: val,
      ...parsed,
    }));
  };

  // ⚡ FIXED RISK ANALYSIS (PORT 4000 FIX)
  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      console.log("Vitals sent:", vitals);

      const res = await fetch('http://localhost:4000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vitals),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Prediction failed');
      }

      setRiskResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-icu-bg text-white font-mono">

      <div className="grid md:grid-cols-2 gap-4 p-4">

        <VitalsForm
          values={vitals}
          onChange={handleChange}
          onSubmit={handleSubmit}
          loading={loading}
        />

        <RiskDisplay result={riskResult} />

      </div>

      {error && (
        <div className="text-red-400 px-4">
          ⚠ {error}
        </div>
      )}

      <div className="p-4 border-t">

        <VoiceRecorder
          onVitalsDetected={updateFromVoice}
          onNoteGenerated={setClinicalNote}
        />

        <ClinicalNote noteData={clinicalNote} />

      </div>

    </div>
  );
}