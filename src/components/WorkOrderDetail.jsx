import { useState } from 'react';
import {
  ChevronLeft, ChevronDown, Boxes, ClipboardList,
  PlayCircle, PlusCircle, ArrowLeftRight, User,
  AlertTriangle, X,
} from 'lucide-react';
import StepPanel from './StepPanel.jsx';
import { WO_PARTS, WO_ACTIVITY, WO_NOTES } from '../lib/data.js';

// ---------- Status stepper --------------------------------------------------
function Stepper({ status }) {
  const steps = ['Planned', 'Running', 'Complete'];
  const activeIdx = status === 'Running' ? 1 : status === 'Completed' ? 2 : 0;
  return (
    <div className="border-b border-slate-100 px-5 py-4">
      <div className="flex items-center">
        {steps.map((s, i) => (
          <div key={s} className={`flex items-center ${i < steps.length - 1 ? 'flex-1' : ''}`}>
            <div className="flex flex-col items-center">
              <div className={[
                'h-3 w-3 rounded-full border-2 transition-colors',
                i <= activeIdx ? 'border-blue-500 bg-blue-500' : 'border-slate-300 bg-white',
              ].join(' ')} />
              <span className={[
                'mt-1.5 whitespace-nowrap text-[10.5px] font-medium',
                i === activeIdx ? 'text-blue-600' : i < activeIdx ? 'text-blue-400' : 'text-slate-400',
              ].join(' ')}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={['mb-3 h-0.5 flex-1 mx-1', i < activeIdx ? 'bg-blue-400' : 'bg-slate-200'].join(' ')} />
            )}
          </div>
        ))}
        <button className="mb-3 ml-3 shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
          <ChevronLeft size={15} />
        </button>
      </div>
    </div>
  );
}

// ---------- Details panel ---------------------------------------------------
function DetailsSection({ wo }) {
  const partLabel = wo.part.split(' ')[0];
  const partName  = wo.part.split(' ').slice(1).join(' ');
  return (
    <div className="border-b border-slate-100 px-5 py-4">
      <h3 className="mb-3 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Details</h3>
      <div className="space-y-3">
        {/* Ordered */}
        <Row label="Ordered">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 shrink-0 rounded border border-slate-200 bg-slate-100" />
            <div>
              <span className="text-[12.5px] font-medium text-blue-600">{partLabel}</span>
              {' '}<span className="text-[10.5px] text-slate-400">Rev D</span>
              <div className="text-[11.5px] text-slate-500">{partName}</div>
            </div>
          </div>
        </Row>
        {/* Quantity */}
        <Row label="Quantity">
          <span className="text-[12.5px] text-slate-800">{wo.quantity}</span>
        </Row>
        {/* Project */}
        <Row label="Project">
          <span className="text-[12.5px] text-slate-400">Unassigned</span>
        </Row>
        {/* Assignee */}
        <Row label="Assignee">
          <div className="flex items-center gap-1.5">
            {wo.assignees.length > 0 ? (
              <>
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[9.5px] font-bold text-white"
                  style={{ backgroundColor: wo.assignees[0].color }}
                >
                  {wo.assignees[0].initials}
                </div>
                <span className="text-[12px] text-slate-400">~</span>
              </>
            ) : (
              <div className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-slate-300">
                <User size={12} className="text-slate-400" />
              </div>
            )}
          </div>
        </Row>
        {/* Owner */}
        <Row label="Owner">
          <div className="flex items-center gap-1.5">
            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-[9px] font-bold text-white">M</div>
            <span className="max-w-[140px] truncate text-[12px] text-slate-600">matt+demo@epsilon3.io</span>
          </div>
        </Row>
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-[72px] shrink-0 pt-0.5 text-[12px] text-slate-500">{label}</span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

// ---------- Activity feed ---------------------------------------------------
const ACTIVITY_CFG = {
  created: { Icon: PlusCircle,    bg: 'bg-emerald-50',  fg: 'text-emerald-500' },
  status:  { Icon: ArrowLeftRight, bg: 'bg-blue-50',     fg: 'text-blue-500'    },
  run:     { Icon: PlayCircle,    bg: 'bg-emerald-50',  fg: 'text-emerald-500' },
};

function ActivitySection({ activity }) {
  return (
    <div className="flex-1 overflow-y-auto px-5 py-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Activity</h3>
        <button className="flex items-center gap-0.5 text-[11px] text-slate-400 hover:text-slate-600">
          Most Recent <ChevronDown size={12} />
        </button>
      </div>
      <ol className="space-y-4">
        {activity.map((item, i) => {
          const cfg = ACTIVITY_CFG[item.type] || ACTIVITY_CFG.created;
          const Icon = cfg.Icon;
          return (
            <li key={i} className="flex gap-3">
              <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${cfg.bg}`}>
                <Icon size={13} className={cfg.fg} />
              </div>
              <div className="min-w-0">
                <div className="text-[12px] leading-snug text-slate-700">
                  {item.type === 'status' ? (
                    <>
                      Status updated from{' '}
                      <span className="rounded bg-slate-100 px-1 py-0.5 text-[10.5px] font-semibold text-slate-600">{item.from}</span>
                      {' '}to{' '}
                      <span className="rounded bg-blue-600 px-1 py-0.5 text-[10.5px] font-semibold text-white">{item.to}</span>
                    </>
                  ) : (
                    item.text
                  )}
                </div>
                {item.by && (
                  <div className="mt-0.5 text-[11px] text-slate-500">by {item.by}</div>
                )}
                <div className="text-[10.5px] text-slate-400">{item.ts}</div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ---------- Resource check tab ----------------------------------------------
function ResourceCheckTab({ wo, parts }) {
  const notes = WO_NOTES[wo.id] || '';
  return (
    <div className="flex-1 overflow-y-auto px-6 py-5">
      {notes && (
        <div className="mb-5">
          <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">Notes</div>
          <div className="text-[13px] text-slate-700">{notes}</div>
        </div>
      )}

      <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">Components Needed</div>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-400">
            <th className="pb-2 text-left font-semibold">Part</th>
            <th className="pb-2 pr-6 text-right font-semibold">Amount Needed</th>
            <th className="pb-2 text-right font-semibold">Available</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => {
            const short = p.available < p.needed;
            const none  = p.available === 0;
            return (
              <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/60">
                <td className="py-2.5 pr-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 shrink-0 rounded border border-slate-200 bg-slate-100" />
                    <div>
                      <span className="text-[12.5px] font-medium text-blue-600">{p.id}</span>
                      {' '}<span className="text-[10.5px] text-slate-400">{p.rev}</span>
                      <div className="text-[11.5px] text-slate-500">{p.name}</div>
                    </div>
                  </div>
                </td>
                <td className="py-2.5 pr-6 text-right text-[12.5px] text-slate-700">{p.needed}</td>
                <td className="py-2.5 text-right">
                  <span className={[
                    'inline-flex items-center gap-1.5 text-[12.5px] font-medium',
                    none ? 'text-rose-600' : short ? 'text-amber-600' : 'text-emerald-600',
                  ].join(' ')}>
                    {p.available}
                    {short && (
                      <span className={`h-2 w-2 rounded-full ${none ? 'bg-rose-500' : 'bg-amber-400'}`} />
                    )}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ---------- Bug banner (same as App.jsx version, self-contained) -------------
function DemoBanner({ banner, onClose }) {
  const silent = banner.kind === 'silent';
  return (
    <div
      key={banner.key}
      className={[
        'flex shrink-0 items-center gap-2 px-5 py-2 text-[12.5px] font-semibold text-white',
        silent ? 'animate-banner-flash bg-rose-600' : 'bg-rose-600',
      ].join(' ')}
    >
      <AlertTriangle size={15} />
      <span>{banner.text}</span>
      {!silent && (
        <button onClick={onClose} className="ml-auto rounded p-0.5 hover:bg-white/20">
          <X size={15} />
        </button>
      )}
    </div>
  );
}

// ---------- Main export -----------------------------------------------------
const TABS = [
  { id: 'resource',     label: 'Resource Check',    Icon: Boxes         },
  { id: 'instructions', label: 'Work Instructions', Icon: ClipboardList },
];

export default function WorkOrderDetail({ wo, run, steps, stepStates, busyStepId, onMarkComplete, banner, onCloseBanner }) {
  const [activeTab, setActiveTab] = useState('resource');
  const parts    = WO_PARTS[wo.id]    || [];
  const activity = WO_ACTIVITY[wo.id] || [];

  return (
    <div className="flex min-h-0 flex-1">
      {/* ── LEFT PANEL ───────────────────────────────────── */}
      <div className="flex w-[280px] shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white">
        <Stepper status={wo.status} />
        <DetailsSection wo={wo} />
        <ActivitySection activity={activity} />
      </div>

      {/* ── RIGHT PANEL ──────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Tab bar */}
        <div className="flex shrink-0 items-center gap-1 border-b border-slate-200 px-5">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={[
                '-mb-px flex items-center gap-1.5 border-b-2 py-2.5 text-[12.5px] font-medium transition-colors',
                activeTab === id
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700',
              ].join(' ')}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'resource' && (
          <ResourceCheckTab wo={wo} parts={parts} />
        )}

        {activeTab === 'instructions' && (
          <div className="flex min-h-0 flex-1 flex-col">
            {banner && <DemoBanner banner={banner} onClose={onCloseBanner} />}
            {run ? (
              <StepPanel
                run={run}
                steps={steps}
                stepStates={stepStates}
                busyStepId={busyStepId}
                onMarkComplete={onMarkComplete}
                onClose={null}
              />
            ) : (
              <div className="flex flex-1 items-center justify-center text-[13px] text-slate-400">
                No work instructions linked to this work order.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
