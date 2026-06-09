import React from 'react';

const fields = [
{ key: 'heartRate',      label: 'Heart Rate',        unit: 'bpm',   min: 20,  max: 250, placeholder: '72',   normal: '60–100' },
{ key: 'systolic',       label: 'BP Systolic',        unit: 'mmHg',  min: 40,  max: 300, placeholder: '120',  normal: '90–140' },
{ key: 'diastolic',      label: 'BP Diastolic',       unit: 'mmHg',  min: 20,  max: 200, placeholder: '80',   normal: '60–90'  },
{ key: 'spo2',           label: 'SpO₂',               unit: '%',     min: 50,  max: 100, placeholder: '98',   normal: '95–100' },
{ key: 'temperature',    label: 'Temperature',        unit: '°C',    min: 30,  max: 45,  placeholder: '37.0', normal: '36.1–37.2' },
{ key: 'respiratoryRate',label: 'Respiratory Rate',   unit: 'br/min',min: 4,   max: 60,  placeholder: '16',   normal: '12–20'  },
];

export default function VitalsForm({ values, onChange, onSubmit, loading }) {
return (
<div className="bg-icu-panel border border-icu-border rounded-xl p-6">
<div className="flex items-center gap-3 mb-6">
<div className="w-2 h-2 rounded-full bg-icu-accent blink"></div>
<h2 className="font-mono text-sm font-semibold text-icu-accent uppercase tracking-widest">
Patient Vitals Input
</h2>
</div>

<div className="grid grid-cols-2 gap-4">
{fields.map((f) => (
<div key={f.key} className="flex flex-col gap-1.5">
<label className="font-mono text-xs text-icu-muted uppercase tracking-wider">
{f.label}
<span className="ml-1 text-icu-border normal-case tracking-normal font-sans">
({f.normal})
</span>
</label>
<div className="relative">
<input
type="number"
step="0.1"
min={f.min}
max={f.max}
value={values[f.key]}
onChange={(e) => onChange(f.key, e.target.value)}
placeholder={f.placeholder}
className="w-full bg-icu-bg border border-icu-border rounded-lg px-3 py-2.5 pr-14
font-mono text-sm text-white placeholder-icu-muted
focus:outline-none focus:border-icu-accent focus:ring-1 focus:ring-icu-accent/30
transition-colors"
/>
<span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-icu-muted">
{f.unit}
</span>
</div>
</div>
))}
</div>

<button
onClick={onSubmit}
disabled={loading}
className="mt-6 w-full bg-icu-accent/10 hover:bg-icu-accent/20 border border-icu-accent/40
hover:border-icu-accent text-icu-accent font-mono text-sm font-semibold
py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2
disabled:opacity-40 disabled:cursor-not-allowed"
>
{loading ? (
<>
<svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
</svg>
Analyzing...
</>
) : (
<>
<span>▶</span> Run Risk Analysis
</>
)}
</button>
</div>
);
}