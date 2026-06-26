// Realistic aerospace procedure-execution mock data for the Runs view.

export const INITIAL_RUNS = [
  {
    id: 'RUN-089',
    procedure: 'Raptor Engine Hot Fire Checkout',
    rev: 'Rev C',
    status: 'Running',
    assignees: [
      { name: 'D. Okonkwo', initials: 'DO', color: '#2563eb' },
      { name: 'S. Petrova', initials: 'SP', color: '#7c3aed' },
    ],
    started: '2026-05-28 06:14',
    issues: 0,
    progress: '14 / 37 steps',
  },
  {
    id: 'RUN-088',
    procedure: 'LEO Satellite Bus Integration',
    rev: 'Rev H',
    status: 'Active',
    assignees: [
      { name: 'J. Marsh', initials: 'JM', color: '#0891b2' },
      { name: 'A. Reyes', initials: 'AR', color: '#db2777' },
      { name: 'K. Nbeki', initials: 'KN', color: '#ca8a04' },
    ],
    started: '2026-05-28 05:02',
    issues: 1,
    progress: '52 / 88 steps',
  },
  {
    id: 'RUN-087',
    procedure: 'Payload Fairing Inspection',
    rev: 'Rev B',
    status: 'Completed',
    assignees: [{ name: 'L. Tanaka', initials: 'LT', color: '#059669' }],
    started: '2026-05-27 22:40',
    issues: 0,
    progress: '19 / 19 steps',
  },
  {
    id: 'RUN-086',
    procedure: 'Delta-V Thruster Calibration',
    rev: 'Rev A',
    status: 'Draft',
    assignees: [],
    started: '—',
    issues: 0,
    progress: '0 / 24 steps',
  },
  {
    id: 'RUN-085',
    procedure: 'FedRAMP Compliance Audit Trail',
    rev: 'Rev D',
    status: 'Critical Issue',
    assignees: [
      { name: 'M. Halvorsen', initials: 'MH', color: '#dc2626' },
      { name: 'R. Idris', initials: 'RI', color: '#ea580c' },
    ],
    started: '2026-05-28 04:18',
    issues: 3,
    progress: '61 / 72 steps',
  },
];

// Step sequence shown in the execution panel when a run is opened.
// RUN-085 is the FedRAMP run — the natural place to demonstrate the audit bug.
export const RUN_STEPS = {
  'RUN-085': [
    { id: '7.1', title: 'Verify GPC string voting set to 4-of-4', done: true },
    { id: '7.2', title: 'Confirm S-band telemetry lock ≥ -92 dBm', done: true },
    { id: '7.3', title: 'Record propellant load: LOX 412.6 kg / RP-1 178.2 kg', done: true },
    { id: '7.4', title: 'Arm flight termination system — dual operator concurrence', done: false },
    { id: '7.5', title: 'Capture audit trail snapshot for AU-2 control evidence', done: false },
    { id: '7.6', title: 'Sign off on FedRAMP High access-control review', done: false },
  ],
  'RUN-089': [
    { id: '3.1', title: 'Chill-in turbopump bearings to -180 °C', done: true },
    { id: '3.2', title: 'Verify igniter TEA-TEB line pressure 320 psia', done: true },
    { id: '3.3', title: 'Open main LOX prevalve — confirm 25% command', done: false },
    { id: '3.4', title: 'Commit to ignition sequence start (T-3.2 s)', done: false },
  ],
};

export const STATUS_STYLES = {
  Running: 'bg-blue-600 text-white',
  Active: 'bg-emerald-600 text-white',
  Completed: 'bg-slate-200 text-slate-700',
  Draft: 'bg-slate-100 text-slate-500',
  'Critical Issue': 'bg-rose-600 text-white',
};

// Seed audit entries that already exist for the FedRAMP run.
export const INITIAL_AUDIT = [
  {
    id: 'au-7003',
    ts: '06:11:48Z',
    user: 'M. Halvorsen',
    action: 'Step 7.3 marked complete — propellant load recorded',
    status: 'Confirmed',
  },
  {
    id: 'au-7002',
    ts: '06:09:22Z',
    user: 'R. Idris',
    action: 'Step 7.2 marked complete — S-band telemetry lock verified',
    status: 'Confirmed',
  },
  {
    id: 'au-7001',
    ts: '06:05:10Z',
    user: 'M. Halvorsen',
    action: 'Run RUN-085 resumed from hold — GPC string voting verified',
    status: 'Confirmed',
  },
];

// Per-work-order parts list (Resource Check tab).
export const WO_PARTS = {
  'WO-36': [
    { id: 'BKVE-001-2025',      rev: 'Rev A', name: 'Hexagonal Modular bus',                                  needed: 10,  available: 1  },
    { id: 'BKVE-PRP-001-2025',  rev: 'Rev A', name: 'Tanks and, thruster and motor',                          needed: 10,  available: 0  },
    { id: 'BKVE-PWR-001-2025',  rev: 'Rev A', name: 'Batteries and PDC',                                      needed: 10,  available: 0  },
    { id: 'BKVE-CDH-001-2025',  rev: 'Rev A', name: 'LRU-1',                                                  needed: 10,  available: 0  },
    { id: 'BKVE-ADCS-001-2025', rev: 'Rev A', name: 'LRU-2',                                                  needed: 10,  available: 0  },
    { id: 'BKVE-EHS-001-2025',  rev: 'Rev A', name: 'Power harness, Signals Harness',                         needed: 20,  available: 0  },
    { id: 'RL-2376-018943',     rev: 'Rev A', name: '19" ALB',                                                needed: 10,  available: 0  },
    { id: 'PL-001-2025',        rev: 'Rev A', name: 'Custom Device',                                          needed: 10,  available: 0  },
    { id: 'BKVE-SA-001-2025',   rev: 'Rev A', name: 'Hinged deployables',                                     needed: 20,  available: 0  },
    { id: 'MS16996-21',         rev: 'Rev A', name: 'Mil. Spec. 18-8 Stainless Steel Socket Head Screws',     needed: 450, available: 20 },
    { id: 'MS15795-810',        rev: 'Rev A', name: 'Mil. Spec. Washers',                                     needed: 450, available: 20 },
  ],
  'WO-35': [
    { id: 'SAT-BUS-001',   rev: 'Rev B', name: 'Satellite Bus Structure',                needed: 1,   available: 1  },
    { id: 'SAT-PWR-002',   rev: 'Rev A', name: 'Solar Array Assembly (2-panel)',          needed: 2,   available: 2  },
    { id: 'SAT-COM-003',   rev: 'Rev C', name: 'S-Band Transponder',                     needed: 1,   available: 0  },
    { id: 'SAT-CDH-004',   rev: 'Rev A', name: 'Command & Data Handling Unit',           needed: 1,   available: 0  },
    { id: 'SAT-PROP-005',  rev: 'Rev A', name: 'Hydrazine Thruster Assembly',            needed: 4,   available: 2  },
    { id: 'MS16996-21',    rev: 'Rev A', name: 'Mil. Spec. Socket Head Screws',          needed: 220, available: 80 },
  ],
  'WO-1': [
    { id: 'RP-001-CORE', rev: 'Rev C', name: 'Raptor Engine Core Assembly',            needed: 1,   available: 0  },
    { id: 'RP-001-TPA',  rev: 'Rev B', name: 'Turbopump Assembly (LOX side)',          needed: 1,   available: 1  },
    { id: 'RP-001-TPB',  rev: 'Rev B', name: 'Turbopump Assembly (Fuel side)',         needed: 1,   available: 1  },
    { id: 'RP-001-IGN',  rev: 'Rev A', name: 'TEA-TEB Igniter Assembly',              needed: 1,   available: 0  },
    { id: 'RP-001-NOZ',  rev: 'Rev D', name: 'Expansion Nozzle — SL config',          needed: 1,   available: 0  },
    { id: 'MS16996-21',  rev: 'Rev A', name: 'Mil. Spec. Socket Head Screws',         needed: 820, available: 450 },
  ],
};

// Per-work-order activity feed.
export const WO_ACTIVITY = {
  'WO-36': [
    { type: 'created', text: 'Created by matt+demo@epsilon3.io',            ts: '2025-02-18 10:57:23 CST' },
    { type: 'status',  from: 'Planned', to: 'Running',
      by: 'matt+demo@epsilon3.io',                                           ts: '2025-02-21 10:23:11 CST' },
    { type: 'run',     text: 'Linked Run AIT-007 158 Started',
      by: 'matt+demo@epsilon3.io',                                           ts: '2025-02-21 10:23:14 CST' },
  ],
  'WO-35': [
    { type: 'created', text: 'Created by j.marsh@acme-space.io',            ts: '2025-02-10 09:14:07 CST' },
    { type: 'status',  from: 'Planned', to: 'Running',
      by: 'j.marsh@acme-space.io',                                           ts: '2025-02-22 07:55:33 CST' },
  ],
  'WO-1': [
    { type: 'created', text: 'Created by matt+demo@epsilon3.io',            ts: '2024-11-04 14:02:51 CST' },
    { type: 'status',  from: 'Planned', to: 'Running',
      by: 'd.okonkwo@acme-space.io',                                         ts: '2026-05-28 06:02:10 CST' },
    { type: 'run',     text: 'Linked Run RUN-089 Hot Fire Checkout started',
      by: 'd.okonkwo@acme-space.io',                                         ts: '2026-05-28 06:14:02 CST' },
  ],
};

// Notes shown in Resource Check > Notes section.
export const WO_NOTES = {
  'WO-36': 'Lots of satellites!',
  'WO-35': 'ACME Satellite bus integration build order. Coordinate with LEO team for integration schedule.',
  'WO-1':  'Raptor engine assembly for static fire test campaign. Follow RF-2026-009 safety protocol.',
};

// Work Orders table data for the Builds → Work Orders view.
// demoRunId maps each row to an INITIAL_RUNS entry so the step drawer still works.
export const INITIAL_WORK_ORDERS = [
  {
    id: 'WO-36',
    project: 'Mystery Spacecraft',
    quantity: 10,
    part: 'CRAFT1234 Mystery Spacecraft',
    status: 'Running',
    assignees: [
      { name: 'M. Halvorsen', initials: 'MH', color: '#dc2626' },
      { name: 'R. Idris', initials: 'RI', color: '#ea580c' },
    ],
    demoRunId: 'RUN-085',
  },
  {
    id: 'WO-35',
    project: 'ACME Satellite Build',
    quantity: 1,
    part: 'CRAFT1234 Mystery Spacecraft',
    status: 'Running',
    assignees: [
      { name: 'J. Marsh', initials: 'JM', color: '#0891b2' },
      { name: 'A. Reyes', initials: 'AR', color: '#db2777' },
    ],
    demoRunId: 'RUN-089',
  },
  {
    id: 'WO-1',
    project: 'Acme Space Work Order',
    quantity: 1,
    part: 'RP-001 Raptor Engine',
    status: 'Running',
    assignees: [
      { name: 'D. Okonkwo', initials: 'DO', color: '#2563eb' },
    ],
    demoRunId: 'RUN-089',
  },
];
