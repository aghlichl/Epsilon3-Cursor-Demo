import { X, Check, Loader2, ShieldCheck, CircleDashed, AlertTriangle } from 'lucide-react';

// Visual treatment for each point in the fixed-mode state machine.
const STATE_UI = {
  pending: { label: 'Pending', cls: 'bg-slate-100 text-slate-500', icon: CircleDashed },
  saving: { label: 'Saving…', cls: 'bg-blue-100 text-blue-700 animate-pulse-blue', icon: Loader2 },
  'audit-logged': { label: 'Audit Logged', cls: 'bg-amber-100 text-amber-700', icon: ShieldCheck },
  confirmed: { label: 'Confirmed', cls: 'bg-emerald-100 text-emerald-700', icon: Check },
  error: { label: 'Failed — rolled back', cls: 'bg-rose-100 text-rose-700', icon: AlertTriangle },
};

function StateBadge({ state }) {
  const ui = STATE_UI[state] || STATE_UI.pending;
  const Icon = ui.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${ui.cls}`}>
      <Icon size={11} className={state === 'saving' ? 'animate-spin' : ''} /> {ui.label}
    </span>
  );
}

export default function StepPanel({ run, steps, stepStates, busyStepId, onMarkComplete, onClose }) {
  return (
    <div className="flex h-full flex-col">
      {/* Panel header */}
      <div className="flex items-start justify-between border-b border-slate-200 px-5 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[12px] font-semibold text-blue-700">{run.id}</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">{run.rev}</span>
          </div>
          <h2 className="mt-0.5 text-[15px] font-bold text-slate-900">{run.procedure}</h2>
          <div className="mt-0.5 text-[11.5px] text-slate-500">Section 7 — Pre-Ignition Compliance · {run.progress}</div>
        </div>
        {onClose && (
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={17} />
          </button>
        )}
      </div>

      {/* Steps */}
      <div className="flex-1 overflow-y-auto px-5 py-3">
        <ol className="space-y-1.5">
          {steps.map((step) => {
            const state = step.done ? 'confirmed' : (stepStates[step.id] || 'pending');
            const isDone = state === 'confirmed';
            const isBusy = busyStepId === step.id;
            const showActions = !isDone;
            return (
              <li
                key={step.id}
                className={[
                  'rounded-lg border px-3.5 py-2.5 transition-colors',
                  isDone ? 'border-slate-200 bg-slate-50/60' : 'border-slate-200 bg-white',
                  state === 'error' ? 'border-rose-300 bg-rose-50/50' : '',
                ].join(' ')}
              >
                <div className="flex items-center gap-3">
                  <span className={[
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold',
                    isDone ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-slate-400',
                  ].join(' ')}>
                    {isDone ? <Check size={12} /> : ''}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-500">{step.id}</span>
                      <StateBadge state={state} />
                    </div>
                    <div className={['mt-0.5 text-[13px] leading-snug', isDone ? 'text-slate-500 line-through decoration-slate-300' : 'text-slate-800'].join(' ')}>
                      {step.title}
                    </div>
                  </div>
                  {showActions && (
                    <button
                      disabled={isBusy}
                      onClick={() => onMarkComplete(step)}
                      className={[
                        'shrink-0 rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors',
                        isBusy
                          ? 'cursor-wait bg-blue-100 text-blue-600'
                          : 'bg-blue-600 text-white hover:bg-blue-700',
                      ].join(' ')}
                    >
                      {isBusy ? 'Writing…' : 'Mark Complete'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 px-5 py-2 text-[11px] text-slate-500">
        Dual-operator concurrence required for FTS steps · changes write to the immutable audit trail →
      </div>
    </div>
  );
}
