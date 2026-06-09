import React, { useState, useRef, useEffect } from 'react';
import jsPDF from 'jspdf';

export default function VoiceRecorder({ onVitalsDetected }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let text = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }

      setTranscript(text);

      const vitals = extractVitals(text);

      // ✅ FIXED: send OBJECT not string
      if (Object.keys(vitals).length > 0) {
        onVitalsDetected?.(vitals);
      }
    };

    recognition.onerror = (e) => {
      console.log('Speech error:', e.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
  }, []);

  // 🧠 VITAL PARSER
  const extractVitals = (text) => {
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

  const toggle = () => {
    if (!recognitionRef.current) return;

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  // 📄 PDF EXPORT
  const exportPDF = () => {
    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.text("PulseTwin AI - ICU Transcript", 10, 10);

    doc.setFont("helvetica", "normal");
    doc.text("Clinical Voice Report:", 10, 20);

    const lines = transcript.split("\n");
    let y = 30;

    lines.forEach(line => {
      doc.text(line, 10, y);
      y += 8;
    });

    doc.save("PulseTwin_Report.pdf");
  };

  return (
    <div className="bg-icu-panel border border-icu-border rounded-xl p-6">

      <h2 className="font-mono text-sm text-icu-accent mb-3">
        Voice + PDF ICU Module
      </h2>

      <div className="flex gap-3 mb-3">
        <button
          onClick={toggle}
          className={`px-4 py-2 rounded text-white font-mono text-sm
          ${isRecording ? 'bg-red-600' : 'bg-green-600'}`}
        >
          {isRecording ? 'Stop' : 'Start Voice'}
        </button>

        <button
          onClick={exportPDF}
          className="px-4 py-2 bg-blue-600 text-white rounded font-mono text-sm"
        >
          Export PDF
        </button>
      </div>

      <textarea
        value={transcript}
        onChange={(e) => {
          setTranscript(e.target.value);

          const vitals = extractVitals(e.target.value);

          // ✅ FIXED: send OBJECT not string
          onVitalsDetected?.(vitals);
        }}
        rows={6}
        className="w-full p-3 bg-icu-bg border border-icu-border rounded text-white font-mono text-sm"
        placeholder="Speak or type clinical notes..."
      />

      <p className="text-xs text-gray-400 mt-2">
        Voice + typing + PDF export enabled
      </p>
    </div>
  );
}