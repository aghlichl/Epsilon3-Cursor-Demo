import { useRef, useEffect } from 'react';
import { TerminalSquare, ChevronDown, Play, Loader2, Trash2 } from 'lucide-react';

const KIND_CLS = {
  cmd: 'text-slate-100',
  dim: 'text-slate-500',
  pass: 'text-emerald-400',
  fail: 'text-rose-400',
  warn: 'text-amber-400',
  info: 'text-sky-400',
  result: 'text-slate-200 font-semibold',
};

export default function Terminal({ open, onToggle, lines, isRunning, onRunTests, onClear, mode }) {
  const scrollRef = useRef(null);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines, open]);

  return (
    <div className="border-t border-slate-800 bg-[#0d1117] font-mono text-[12px]">
      {/* Terminal title bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 px-3 py-1.5">
        <button onClick={onToggle} className="flex items-center gap-1.5 text-slate-300 hover:text-white">
          <TerminalSquare size={14} />
          <span className="text-[11.5px] font-semibold tracking-wide">TERMINAL</span>
          <ChevronDown size={13} className={`text-slate-500 transition-transform ${open ? '' : '-rotate-90'}`} />
        </button>
        <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">vitest</span>
        <span className="text-[10.5px] text-slate-600">— src/lib/runStatusHandler.test.js · mode: {mode}</span>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={onClear}
            disabled={isRunning}
            className="flex items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-200 disabled:opacity-40"
          >
            <Trash2 size={12} /> Clear
          </button>
          <button
            onClick={onRunTests}
            disabled={isRunning}
            className="flex items-center gap-1.5 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 disabled:cursor-wait disabled:bg-emerald-800"
          >
            {isRunning ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
            {isRunning ? 'Running…' : 'Run Tests'}
          </button>
        </div>
      </div>

      {/* Output */}
      {open && (
        <div ref={scrollRef} className="h-[208px] overflow-y-auto px-3 py-2 leading-[1.55]">
          {lines.length === 0 && (
            <div className="text-slate-600">
              <span className="text-emerald-500">➜</span>{' '}
              <span className="text-sky-400">epsilon3-demo</span>{' '}
              <span className="text-slate-400">npm run test</span>
              <span className="ml-1 inline-block h-3.5 w-[7px] translate-y-0.5 animate-pulse bg-slate-400" />
            </div>
          )}
          {lines.map((l, i) => (
            <div key={i} className={`whitespace-pre-wrap ${KIND_CLS[l.kind] || 'text-slate-300'}`}>
              {l.text || ' '}
            </div>
          ))}
          {isRunning && (
            <span className="inline-block h-3.5 w-[7px] translate-y-0.5 animate-pulse bg-slate-400" />
          )}
        </div>
      )}
    </div>
  );
}
