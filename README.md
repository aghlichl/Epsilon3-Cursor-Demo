# Epsilon3 — Procedure Execution (Demo)

A high-fidelity mock of the Epsilon3 procedure-execution platform, built to
demonstrate how Cursor fixes a real compliance bug in a live sales setting.

The bug is genuine — `Promise.all` fires the status update and the audit-log
write together and swallows audit failures, so a step's status can silently
advance on the frontend with **no persisted audit record**. Under FedRAMP High
(NIST 800-53 AU-2 / AU-9) that is a compliance violation, not a UX glitch.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run test     # Vitest — buggy mode: 1 pass / 2 fail
```

## Where the code lives

| Concern | File |
| --- | --- |
| The bug + the fix (both paths) | `src/lib/runStatusHandler.js` |
| Vitest suite (the compliance invariant) | `src/lib/runStatusHandler.test.js` |
| In-browser test runner (same assertions) | `src/lib/testRunner.js` |
| Runs view, toggle, drawer, wiring | `src/App.jsx` |
| Sidebar / Audit Log / Step panel / Terminal | `src/components/` |

## Demo runbook

1. **Set the scene.** Open `RUN-085 — FedRAMP Compliance Audit Trail` (the red
   *Critical Issue* row). The Audit Log panel on the right is the compliance trail.
2. **Show the bug.** With the top toggle on **Introduce Bug**, mark step `7.4`
   (Arm flight termination system) complete a few times. ~30% of the time the
   audit write fails: a red *“Audit Log Write Failed — Compliance Risk”* banner
   flashes and vanishes, the step still flips to **Confirmed**, and the Audit Log
   shows a red **MISSING** entry — a silent compliance gap.
3. **Prove it in tests.** Hit **Run Tests** in the terminal. Buggy mode →
   `1 passed / 2 failed`, ending in `⛔ FedRAMP High invariant VIOLATED`.
4. **Apply the fix.** Flip the toggle to **Apply Fix**. Writes are now sequenced:
   the audit entry is written first and the status only persists once it confirms.
5. **Show the fixed behavior.** Mark steps complete — watch the state machine
   `Pending → Saving → Audit Logged → Confirmed` (grey → blue pulse → amber →
   green) and the audit entry appear in real time. If the audit write ever fails,
   the status rolls back and a visible error is surfaced — no silent gap.
6. **Prove the fix.** **Run Tests** again → `3 passed`, ending in
   `✅ FedRAMP High invariant holds`.

## Stack

React + hooks · Tailwind · lucide-react · Recharts · Vitest · no backend
(async writes simulated with `setTimeout`; intermittent failure via `Math.random()`).
