import {
  Search, ChevronDown, PlayCircle, FileText, BarChart3, Boxes,
  FlaskConical, AlertTriangle, ShieldAlert, CalendarRange, Database,
  Settings, PanelLeftClose, ChevronRight,
} from 'lucide-react';
import logoUrl from '../images/Epsilon3+30dpi+RGB+white+trimmed.webp';

const NAV = [
  { label: 'Runs', icon: PlayCircle },
  { label: 'Procedures', icon: FileText },
  {
    label: 'Builds',
    icon: Boxes,
    expanded: true,
    children: [
      { label: 'Work Orders', active: true },
      { label: 'Inventory' },
      { label: 'Parts' },
      { label: 'Tools' },
      { label: 'Purchase Orders' },
      { label: 'Insights' },
    ],
  },
  { label: 'Testing', icon: FlaskConical },
  { label: 'Issues', icon: AlertTriangle, badge: 4 },
  { label: 'Risks', icon: ShieldAlert },
  { label: 'Planning', icon: CalendarRange },
  { label: 'Data', icon: Database },
];

function NavItem({ item }) {
  const Icon = item.icon;

  if (item.children) {
    return (
      <div>
        <div className="flex w-full items-center gap-0.5 px-2 py-1">
          <button
            type="button"
            className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-md py-0.5 text-[13px] font-medium text-white transition-colors hover:bg-white/5"
          >
            <Icon size={16} className="shrink-0 text-white" strokeWidth={1.75} />
            <span className="flex-1 text-left">{item.label}</span>
          </button>
          <button
            type="button"
            aria-label={`${item.label} settings`}
            className="shrink-0 rounded p-1 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Settings size={14} strokeWidth={1.75} />
          </button>
          <ChevronDown size={14} className="mr-1 shrink-0 text-slate-400" strokeWidth={1.75} />
        </div>
        {item.expanded !== false && (
          <div className="ml-[22px] mt-0.5 space-y-0.5 border-l border-white/15 pl-3">
            {item.children.map((c) => (
              <button
                key={c.label}
                type="button"
                className={[
                  'block w-full rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors',
                  c.active
                    ? 'bg-white/10 font-medium text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white',
                ].join(' ')}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        className={[
          'group flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
          item.active
            ? 'bg-blue-500/15 text-white ring-1 ring-inset ring-blue-400/30'
            : 'text-slate-300 hover:bg-white/5 hover:text-white',
        ].join(' ')}
      >
        <Icon size={16} className={item.active ? 'text-blue-300' : 'text-slate-400 group-hover:text-slate-200'} />
        <span className="flex-1 text-left">{item.label}</span>
        {item.badge != null && (
          <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
            {item.badge}
          </span>
        )}
      </button>
    </div>
  );
}

export default function Sidebar() {
  return (
    <aside className="flex w-[208px] shrink-0 flex-col bg-[#1a2332] text-white">
      {/* Logo + search */}
      <div className="flex items-center justify-between px-4 py-3">
        <img
          src={logoUrl}
          alt="Epsilon3"
          className="h-3.5 w-auto max-h-3.5 shrink-0 object-contain object-left"
          draggable="false"
        />
        <button
          type="button"
          aria-label="Search"
          className="shrink-0 rounded p-1 text-slate-300 hover:bg-white/5 hover:text-white"
        >
          <Search size={14} strokeWidth={1.75} />
        </button>
      </div>

      {/* Org switcher */}
      <button className="mx-3 mb-2 flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-2 text-left hover:bg-white/5">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-[11px] font-bold">A</div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12.5px] font-semibold text-white">Acme Space Corp</div>
        </div>
        <ChevronsUpDown />
      </button>

      {/* User row */}
      <div className="mx-3 mb-3 flex items-center gap-2 rounded-md px-1 py-1">
        <div className="relative">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-[11px] font-bold">M</div>
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1a2332] bg-rose-500" />
        </div>
        <span className="truncate text-[11.5px] text-slate-300">matt+demo@epsilon3.io</span>
      </div>

      {/* Project label */}
      <div className="mx-3 mb-1 flex items-center justify-between px-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Project</span>
        <button className="flex items-center gap-0.5 text-[11px] font-medium text-slate-300 hover:text-white">
          (All) <ChevronDown size={12} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-1">
        {NAV.map((item) => <NavItem key={item.label} item={item} />)}
      </nav>

      {/* Footer */}
      <div className="space-y-0.5 border-t border-white/10 px-2 py-2">
        <button className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] text-slate-300 hover:bg-white/5 hover:text-white">
          <Settings size={16} className="text-slate-400" /> Settings
        </button>
        <button className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] text-slate-300 hover:bg-white/5 hover:text-white">
          <PanelLeftClose size={16} className="text-slate-400" /> Collapse
        </button>
      </div>
    </aside>
  );
}

function ChevronsUpDown() {
  return (
    <div className="flex flex-col text-slate-500">
      <ChevronRight size={11} className="-mb-1 -rotate-90" />
      <ChevronRight size={11} className="rotate-90" />
    </div>
  );
}
