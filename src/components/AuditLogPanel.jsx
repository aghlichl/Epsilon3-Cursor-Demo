import { ShieldCheck, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

function Entry({ entry }) {
  const missing = entry.status === 'MISSING';
  return (
    <div
      className={[
        'animate-fade-in rounded-md border px-3 py-2.5',
        missing
          ? 'border-rose-300 bg-rose-50'
          : 'border-slate-200 bg-white',
      ].join(' ')}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
          <Clock size={11} /> {entry.ts}
        </div>
        {missing ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-700">
            <AlertTriangle size={11} /> Missing
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            <CheckCircle2 size={11} /> Confirmed
          </span>
        )}
      </div>
      <div className={['mt-1.5 text-[12.5px] leading-snug', missing ? 'font-medium text-rose-800' : 'text-slate-800'].join(' ')}>
        {entry.action}
      </div>
      <div className="mt-1 text-[11px] text-slate-500">{entry.user}</div>
      {missing && (
        <div className="mt-1.5 border-t border-rose-200 pt-1.5 text-[10.5px] font-medium text-rose-600">
          No audit record persisted for this status change — FedRAMP High AU-2 violation.
        </div>
      )}
    </div>
  );
}

export default function AuditLogPanel({ entries, runId = 'RUN-085' }) {
  const missingCount = entries.filter((e) => e.status === 'MISSING').length;
  return (
    <aside className="flex w-[280px] shrink-0 flex-col border-l border-slate-200 bg-slate-50">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className={missingCount ? 'text-rose-500' : 'text-emerald-600'} />
          <span className="text-[13px] font-bold text-slate-900">Audit Log</span>
        </div>
        <span
          className={[
            'rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
            missingCount ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700',
          ].join(' ')}
        >
          {missingCount ? `${missingCount} gap${missingCount > 1 ? 's' : ''}` : 'FedRAMP High'}
        </span>
      </div>

      <div className="border-b border-slate-200 bg-white px-4 py-1.5 text-[10.5px] uppercase tracking-wider text-slate-400">
        {runId} · immutable trail
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {entries.map((e) => <Entry key={e.id} entry={e} />)}
      </div>
    </aside>
  );
}
