import React from 'react';

const STATUS_CONFIG = {
  Stable:   { color: '#00e5a0', bg: 'bg-icu-green/10',  border: 'border-icu-green/40',  text: 'text-icu-green',  dot: 'bg-icu-green'  },
  Warning:  { color: '#f5c842', bg: 'bg-icu-yellow/10', border: 'border-icu-yellow/40', text: 'text-icu-yellow', dot: 'bg-icu-yellow' },
  Critical: { color: '#ff4560', bg: 'bg-icu-red/10',    border: 'border-icu-red/40',    text: 'text-icu-red',    dot: 'bg-icu-red pulse-ring' },
};

function ScoreMeter({ score, status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Stable;
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#1a2d4a" strokeWidth="8" />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke={cfg.color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-3xl font-bold text-white">{score}</span>
          <span className="font-mono text-xs text-icu-muted">/100</span>
        </div>
      </div>

      <p className="font-mono text-xs text-icu-muted mt-2 uppercase tracking-widest">
        Risk Score
      </p>
    </div>
  );
}

export default function RiskDisplay({ result }) {
  if (!result) {
    return (
      <div className="bg-icu-panel border border-icu-border rounded-xl p-6 flex flex-col items-center justify-center min-h-64">
        <div className="text-icu-border text-4xl mb-3">♡</div>
        <p className="font-mono text-sm text-icu-muted text-center">
          Enter vitals and run analysis<br />to see risk assessment
        </p>
      </div>
    );
  }

  const { riskScore, status, explanation, flags, timestamp } = result;
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Stable;

  return (
    <div className={`bg-icu-panel border ${cfg.border} rounded-xl p-6`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-2 h-2 rounded-full blink"
            style={{ backgroundColor: cfg.color }}
          ></div>

          <h2
            className="font-mono text-sm font-semibold uppercase tracking-widest"
            style={{ color: cfg.color }}
          >
            Risk Assessment
          </h2>
        </div>

        <span className="font-mono text-xs text-icu-muted">
          {new Date(timestamp).toLocaleTimeString()}
        </span>
      </div>

      <div className="flex items-center gap-6">
        <ScoreMeter score={riskScore} status={status} />

        <div className="flex-1">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${cfg.bg} border ${cfg.border} mb-3`}
          >
            <div className={`w-2 h-2 rounded-full ${cfg.dot}`}></div>
            <span className={`font-mono text-sm font-bold ${cfg.text}`}>
              {status}
            </span>
          </div>

          <p className="text-sm text-gray-300 leading-relaxed mb-3">
            {explanation}
          </p>

          <div className="h-1.5 bg-icu-border rounded-full overflow-hidden">
            <div
              className="h-full score-bar rounded-full"
              style={{
                width: `${riskScore}%`,
                backgroundColor: cfg.color,
              }}
            />
          </div>
        </div>
      </div>

      {flags && flags.length > 0 && (
        <div className="mt-4 pt-4 border-t border-icu-border">
          <p className="font-mono text-xs text-icu-muted uppercase tracking-wider mb-2">
            Detected Abnormalities
          </p>

          <div className="flex flex-wrap gap-2">
            {flags.map((f, i) => (
              <span
                key={i}
                className={`text-xs font-mono px-2 py-1 rounded ${cfg.bg} ${cfg.text} border ${cfg.border}`}
              >
                {f}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}