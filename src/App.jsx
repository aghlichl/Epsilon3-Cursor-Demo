import { useState, useMemo, useCallback } from 'react';
import {
  Search, SlidersHorizontal, Plus, ArrowUpDown, ArrowUp, ArrowDown,
  Bug, ShieldCheck, CircleDot, ChevronRight,
} from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import AuditLogPanel from './components/AuditLogPanel.jsx';
import WorkOrderDetail from './components/WorkOrderDetail.jsx';
import Terminal from './components/Terminal.jsx';
import { completeStep } from './lib/runStatusHandler.js';
import { runScenarios } from './lib/testRunner.js';
import { INITIAL_RUNS, INITIAL_WORK_ORDERS, RUN_STEPS, STATUS_STYLES, INITIAL_AUDIT } from './lib/data.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const nowZ = () => new Date().toISOString().slice(11, 19) + 'Z';

// Audit trail seed for a given run (RUN-085 is the FedRAMP run).
function seedFor(runId) {
  if (runId === 'RUN-085') return INITIAL_AUDIT.map((e) => ({ ...e }));
  return [
    {
      id: `seed-${runId}`,
      ts: nowZ(),
      user: 'matt+demo',
      action: `Run ${runId} opened — operator authentication verified`,
      status: 'Confirmed',
    },
  ];
}

const COLUMNS = [
  { key: 'id', label: 'Work Order', sortable: true, w: 'w-[110px]' },
  { key: 'project', label: 'Project', sortable: true },
  { key: 'quantity', label: 'Quantity', sortable: true, w: 'w-[96px]' },
  { key: 'part', label: 'Part', sortable: true },
  { key: 'status', label: 'Status', sortable: false, w: 'w-[130px]' },
  { key: 'assignees', label: 'Assignees', sortable: false, w: 'w-[150px]' },
];

export default function App() {
  const [mode, setMode] = useState('buggy'); // 'buggy' | 'fixed'
  const [tab, setTab] = useState('Active');
  const [sort, setSort] = useState({ key: 'id', dir: 'desc' });

  const [selectedWoId, setSelectedWoId] = useState(null);
  const [selectedRunId, setSelectedRunId] = useState(null);
  const [stepStates, setStepStates] = useState({});
  const [busyStepId, setBusyStepId] = useState(null);
  const [completedExtra, setCompletedExtra] = useState({}); // stepId -> true (UI persisted)

  const [audit, setAudit] = useState(() => seedFor('RUN-085'));
  const [auditRunId, setAuditRunId] = useState('RUN-085');
  const [banner, setBanner] = useState(null); // { kind:'silent'|'rollback', text }

  const [termOpen, setTermOpen] = useState(true);
  const [termLines, setTermLines] = useState([]);
  const [testsRunning, setTestsRunning] = useState(false);

  const selectedRun = INITIAL_RUNS.find((r) => r.id === selectedRunId) || null;
  const selectedWo  = INITIAL_WORK_ORDERS.find((w) => w.id === selectedWoId) || null;

  // -- Work order table filtering + sorting ---------------------------------
  const rows = useMemo(() => {
    const filtered = INITIAL_WORK_ORDERS.filter((r) =>
      tab === 'Active' ? r.status !== 'Completed' : r.status === 'Completed',
    );
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sort.key], bv = b[sort.key];
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });
  }, [tab, sort]);

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));

  // -- Open / close the work order detail page ------------------------------
  const openDetail = (woId, runId) => {
    setSelectedWoId(woId);
    setSelectedRunId(runId);
    setStepStates({});
    setCompletedExtra({});
    setBusyStepId(null);
    setBanner(null);
    setAudit(seedFor(runId));
    setAuditRunId(runId);
  };

  const closeDetail = () => {
    setSelectedWoId(null);
    setSelectedRunId(null);
    setBanner(null);
  };

  // -- Switch between buggy / fixed (resets the live demo state) -------------
  const switchMode = (next) => {
    if (next === mode) return;
    setMode(next);
    setStepStates({});
    setCompletedExtra({});
    setBusyStepId(null);
    setBanner(null);
    if (selectedRunId) setAudit(seedFor(selectedRunId));
    else               setAudit(seedFor('RUN-085'));
    setTermLines([]);
  };

  const flashSilentBanner = useCallback((text) => {
    const key = Date.now();
    setBanner({ kind: 'silent', text, key });
    // The banner flashes briefly then disappears — that is the silent failure.
    setTimeout(() => setBanner((b) => (b && b.key === key ? null : b)), 2600);
  }, []);

  // -- Mark a step complete -- the demonstrated write path ------------------
  const markComplete = async (step) => {
    if (busyStepId) return;
    setBusyStepId(step.id);
    setBanner(null);
    setStepStates((s) => ({ ...s, [step.id]: 'saving' }));

    const run = selectedRun;
    const operator = run?.assignees?.[0]?.name || 'matt+demo';
    const action = `Step ${step.id} marked complete — ${step.title}`;

    // Simulated async backend writes. The audit write fails intermittently (~30%).
    const auditWillFail = Math.random() < 0.3;
    const writeStatus = () => sleep(rand(420, 560));
    const writeAudit = () =>
      new Promise((res, rej) =>
        setTimeout(() => (auditWillFail ? rej(new Error('audit backend 503')) : res()), rand(620, 820)),
      );

    const result = await completeStep({
      mode,
      writeStatus,
      writeAudit,
      onState: (st) => setStepStates((s) => ({ ...s, [step.id]: st })),
    });

    if (mode === 'buggy') {
      // Status silently succeeds regardless of the audit outcome.
      setStepStates((s) => ({ ...s, [step.id]: 'confirmed' }));
      setCompletedExtra((c) => ({ ...c, [step.id]: true }));
      if (!result.auditPersisted) {
        flashSilentBanner('Audit Log Write Failed — Compliance Risk');
        // The status changed but no audit record persisted: render the gap.
        setAudit((a) => [{ id: `gap-${step.id}-${Date.now()}`, ts: nowZ(), user: operator, action, status: 'MISSING' }, ...a]);
      } else {
        setAudit((a) => [{ id: `ok-${step.id}-${Date.now()}`, ts: nowZ(), user: operator, action, status: 'Confirmed' }, ...a]);
      }
    } else {
      // Fixed path: sequenced writes.
      if (result.statusPersisted) {
        setCompletedExtra((c) => ({ ...c, [step.id]: true }));
        setAudit((a) => [{ id: `ok-${step.id}-${Date.now()}`, ts: nowZ(), user: operator, action, status: 'Confirmed' }, ...a]);
      } else {
        // Audit failed → status rolled back, error surfaced, NO compliance gap created.
        setBanner({
          kind: 'rollback',
          key: Date.now(),
          text: 'Audit log write failed — status update rolled back. Step not marked complete; no compliance gap created.',
        });
        setStepStates((s) => ({ ...s, [step.id]: 'error' }));
        setTimeout(() => setStepStates((s) => ({ ...s, [step.id]: 'pending' })), 1800);
      }
    }
    setBusyStepId(null);
  };

  // -- Run the Vitest suite (real assertions, streamed output) --------------
  const runTests = async () => {
    if (testsRunning) return;
    setTestsRunning(true);
    setTermOpen(true);
    setTermLines([]);

    const results = await runScenarios(mode);
    const passed = results.filter((r) => r.passed).length;
    const failed = results.length - passed;

    const lines = [];
    const push = (text, kind) => lines.push({ text, kind });
    push('$ npm run test', 'cmd');
    push('', 'dim');
    push(' RUN  v2.1.8  /Users/ag/Desktop/epsilon33', 'dim');
    push('', 'dim');
    push(`${failed ? ' ❯' : ' ✓'} src/lib/runStatusHandler.test.js (${results.length})`, failed ? 'info' : 'pass');
    push('   run status update handler — FedRAMP High audit invariant', 'dim');
    for (const r of results) {
      if (r.passed) {
        push(`     ✓ ${r.name}  ${r.durationMs}ms`, 'pass');
      } else {
        push(`     ✗ ${r.name}  ${r.durationMs}ms`, 'fail');
        push(`         AssertionError: ${r.assertion}`, 'fail');
        push(`           → ${r.detail}`, 'dim');
      }
    }
    push('', 'dim');
    push(` Test Files  ${failed ? '1 failed' : '1 passed'} (1)`, 'result');
    push(`      Tests  ${failed ? `${failed} failed | ${passed} passed` : `${passed} passed`} (${results.length})`, 'result');
    push(`   Duration  ${Math.round(results.reduce((a, r) => a + r.durationMs, 0) + rand(40, 90))}ms`, 'dim');
    push('', 'dim');
    push(
      failed
        ? ' ⛔  FedRAMP High invariant VIOLATED — a status change can persist with no audit record'
        : ' ✅  FedRAMP High invariant holds — no status change without a confirmed audit record',
      failed ? 'fail' : 'pass',
    );

    for (const line of lines) {
      setTermLines((prev) => [...prev, line]);
      await sleep(rand(70, 240));
    }
    setTestsRunning(false);
  };

  const steps = selectedRunId
    ? (RUN_STEPS[selectedRunId] || []).map((st) => ({ ...st, done: st.done || !!completedExtra[st.id] }))
    : [];

  return (
    <div className="flex h-screen w-screen overflow-hidden text-slate-900">
      <Sidebar />

      {/* center column: main + audit, with terminal docked below */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1">
          {/* MAIN */}
          <main className="relative flex min-w-0 flex-1 flex-col bg-white">

            {selectedWo ? (
              /* ── DETAIL VIEW ─────────────────────────────────── */
              <>
                {/* Breadcrumb + Complete */}
                <div className="flex shrink-0 items-center gap-1.5 border-b border-slate-200 px-5 py-2.5">
                  <button
                    onClick={closeDetail}
                    className="text-[13px] font-medium text-blue-600 hover:underline"
                  >
                    Work Orders
                  </button>
                  <ChevronRight size={14} className="text-slate-400" />
                  <span className="text-[13px] font-semibold text-slate-800">
                    {selectedWo.id} {selectedWo.project}
                  </span>
                  <button className="ml-auto rounded-md bg-blue-600 px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-blue-700">
                    Complete
                  </button>
                </div>

                {/* Bug / Fix toggle */}
                <ModeToggle mode={mode} onChange={switchMode} />

                {/* Detail panels */}
                <WorkOrderDetail
                  wo={selectedWo}
                  run={selectedRun}
                  steps={steps}
                  stepStates={stepStates}
                  busyStepId={busyStepId}
                  onMarkComplete={markComplete}
                  banner={banner}
                  onCloseBanner={() => setBanner(null)}
                />
              </>
            ) : (
              /* ── TABLE VIEW ──────────────────────────────────── */
              <>
                {/* Top bar */}
                <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-5 py-3">
                  <h1 className="text-[17px] font-bold tracking-tight text-slate-900">Work Orders</h1>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                    {INITIAL_WORK_ORDERS.filter((r) => r.status !== 'Completed').length} active
                  </span>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="relative">
                      <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        placeholder="Search Work Orders…"
                        className="w-[260px] rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                    <button className="flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-[12.5px] font-medium text-slate-600 hover:bg-slate-50">
                      <SlidersHorizontal size={14} /> Filters
                    </button>
                    <button className="flex items-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-blue-700">
                      <Plus size={14} /> New Work Order
                    </button>
                  </div>
                </div>

                {/* Bug / Fix toggle */}
                <ModeToggle mode={mode} onChange={switchMode} />

                {/* Tabs */}
                <div className="flex shrink-0 items-center gap-5 border-b border-slate-200 px-5">
                  {['Active', 'Ended'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className={[
                        '-mb-px border-b-2 py-2 text-[13px] font-semibold transition-colors',
                        tab === t ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700',
                      ].join(' ')}
                    >
                      {t}
                      <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] text-slate-500">
                        {INITIAL_WORK_ORDERS.filter((r) => (t === 'Active' ? r.status !== 'Completed' : r.status === 'Completed')).length}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Table */}
                <div className="min-h-0 flex-1 overflow-auto">
                  <table className="w-full border-collapse text-[13px]">
                    <thead className="sticky top-0 z-10 bg-slate-50">
                      <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                        {COLUMNS.map((c) => (
                          <th
                            key={c.key}
                            onClick={() => c.sortable && toggleSort(c.key)}
                            className={[
                              'px-4 py-2.5 text-left font-semibold',
                              c.w || '',
                              c.sortable ? 'cursor-pointer select-none hover:text-slate-700' : '',
                            ].join(' ')}
                          >
                            <span className="inline-flex items-center gap-1">
                              {c.label}
                              {c.sortable && (sort.key === c.key
                                ? (sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)
                                : <ArrowUpDown size={12} className="text-slate-300" />)}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr
                          key={r.id}
                          onClick={() => openDetail(r.id, r.demoRunId)}
                          className="cursor-pointer border-b border-slate-100 hover:bg-slate-50"
                        >
                          <td className="px-4 py-2.5 font-mono text-[12px] font-semibold text-blue-700">{r.id}</td>
                          <td className="px-4 py-2.5 font-medium text-slate-800">{r.project}</td>
                          <td className="px-4 py-2.5 text-[13px] text-slate-700">{r.quantity}</td>
                          <td className="px-4 py-2.5 text-[12.5px] text-slate-700">{r.part}</td>
                          <td className="px-4 py-2.5"><StatusPill status={r.status} /></td>
                          <td className="px-4 py-2.5"><Assignees people={r.assignees} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </main>

          {/* AUDIT LOG */}
          <AuditLogPanel entries={audit} runId={auditRunId} />
        </div>

        {/* TERMINAL */}
        <Terminal
          open={termOpen}
          onToggle={() => setTermOpen((o) => !o)}
          lines={termLines}
          isRunning={testsRunning}
          onRunTests={runTests}
          onClear={() => setTermLines([])}
          mode={mode}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

function ModeToggle({ mode, onChange }) {
  const buggy = mode === 'buggy';
  return (
    <div
      className={[
        'flex items-center gap-3 border-b px-5 py-2.5',
        buggy ? 'border-rose-200 bg-rose-50' : 'border-emerald-200 bg-emerald-50',
      ].join(' ')}
    >
      <div className="flex items-center gap-2">
        {buggy ? <Bug size={16} className="text-rose-600" /> : <ShieldCheck size={16} className="text-emerald-600" />}
        <span className={['text-[12.5px] font-semibold', buggy ? 'text-rose-700' : 'text-emerald-700'].join(' ')}>
          {buggy
            ? 'Bug active: status & audit writes fire together — audit failures are swallowed (silent compliance gap)'
            : 'Fix applied: writes are sequenced — status only persists after the audit record confirms'}
        </span>
      </div>

      <div className="ml-auto inline-flex overflow-hidden rounded-md border border-slate-300 bg-white text-[12px] font-semibold shadow-sm">
        <button
          onClick={() => onChange('buggy')}
          className={['flex items-center gap-1.5 px-3 py-1.5', buggy ? 'bg-rose-600 text-white' : 'text-slate-600 hover:bg-slate-50'].join(' ')}
        >
          <Bug size={13} /> Introduce Bug
        </button>
        <button
          onClick={() => onChange('fixed')}
          className={['flex items-center gap-1.5 px-3 py-1.5', !buggy ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'].join(' ')}
        >
          <ShieldCheck size={13} /> Apply Fix
        </button>
      </div>
    </div>
  );
}


function StatusPill({ status }) {
  const running = status === 'Running';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[status]}`}>
      {running && <CircleDot size={10} className="animate-pulse" />}
      {status}
    </span>
  );
}

function Assignees({ people }) {
  if (!people.length) return <span className="text-[12px] text-slate-300">Unassigned</span>;
  return (
    <div className="flex items-center">
      <div className="flex -space-x-1.5">
        {people.slice(0, 3).map((p) => (
          <div
            key={p.initials}
            title={p.name}
            className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[9.5px] font-bold text-white"
            style={{ backgroundColor: p.color }}
          >
            {p.initials}
          </div>
        ))}
      </div>
      <span className="ml-2 text-[11.5px] text-slate-500">
        {people.length} {people.length === 1 ? 'assignee' : 'assignees'}
      </span>
    </div>
  );
}
