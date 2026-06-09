import React from 'react';

export default function ClinicalNote({ noteData }) {
if (!noteData) {
return (
<div className="bg-icu-panel border border-icu-border rounded-xl p-6 flex flex-col items-center justify-center min-h-48">
<div className="text-icu-border text-3xl mb-3">📋</div>
<p className="font-mono text-sm text-icu-muted text-center">
Record voice input and generate<br/>a structured clinical note
</p>
</div>
);
}

const { structuredNote, timestamp, rawInput } = noteData;
const { patientCondition, observations, suggestedAction } = structuredNote;

const sections = [
{ label: 'Patient Condition', value: patientCondition, icon: '◈' },
{ label: 'Observations',      value: observations,      icon: '◉' },
{ label: 'Suggested Action',  value: suggestedAction,   icon: '◆' },
];

return (
<div className="bg-icu-panel border border-icu-accent/30 rounded-xl p-6">
<div className="flex items-center justify-between mb-5">
<div className="flex items-center gap-3">
<div className="w-2 h-2 rounded-full bg-icu-accent"></div>
<h2 className="font-mono text-sm font-semibold text-icu-accent uppercase tracking-widest">
Clinical Note
</h2>
</div>
<span className="font-mono text-xs text-icu-muted">
{new Date(timestamp).toLocaleTimeString()}
</span>
</div>

<div className="space-y-4">
{sections.map((s) => (
<div key={s.label} className="border-l-2 border-icu-accent/30 pl-4">
<p className="font-mono text-xs text-icu-accent uppercase tracking-widest mb-1">
{s.icon} {s.label}
</p>
<p className="text-sm text-gray-300 leading-relaxed">{s.value}</p>
</div>
))}
</div>

{rawInput && (
<details className="mt-5 group">
<summary className="font-mono text-xs text-icu-muted cursor-pointer hover:text-icu-accent transition-colors">
▸ Raw transcript
</summary>
<p className="mt-2 text-xs font-mono text-icu-muted bg-icu-bg border border-icu-border rounded p-3 leading-relaxed">
{rawInput}
</p>
</details>
)}
</div>
);
}