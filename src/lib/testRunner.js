// =============================================================================
// testRunner.js
//
// A tiny in-browser harness that executes the SAME three scenarios as
// runStatusHandler.test.js against the live handler, so the terminal panel
// reflects real assertions rather than canned text. Pass/fail flips with mode.
// =============================================================================

import { completeStep } from './runStatusHandler.js';

const okStatus = () => Promise.resolve('STATUS_OK');
const failingAudit = () => Promise.reject(new Error('audit backend 503'));

function assert(label, condition, detail) {
  if (!condition) {
    const e = new Error(detail || label);
    e.assertion = label;
    throw e;
  }
}

const SCENARIOS = [
  {
    // This characterization test evolves with the code: in buggy mode it pins
    // the silent-failure behavior (proving the bug exists); once the fix lands
    // it is updated to assert the silent failure is gone. Both forms run real
    // assertions against the live handler.
    name(mode) {
      return mode === 'buggy'
        ? 'audit log write failure causes silent status update'
        : 'audit log write failure no longer causes silent status update';
    },
    file: 'src/lib/runStatusHandler.test.js',
    async run(mode) {
      const r = await completeStep({ mode, writeStatus: okStatus, writeAudit: failingAudit });
      if (mode === 'buggy') {
        assert(
          'expect(result.statusPersisted).toBe(true)',
          r.statusPersisted === true,
          `expected statusPersisted true, received ${r.statusPersisted}`,
        );
        assert(
          'expect(result.auditPersisted).toBe(false)',
          r.auditPersisted === false,
          `expected auditPersisted false, received ${r.auditPersisted}`,
        );
      } else {
        assert(
          'expect(result.statusPersisted).toBe(false)',
          r.statusPersisted === false,
          `expected statusPersisted false (silent failure eliminated), received ${r.statusPersisted}`,
        );
      }
    },
  },
  {
    name: 'status update rolls back if audit log fails',
    file: 'src/lib/runStatusHandler.test.js',
    async run(mode) {
      const r = await completeStep({ mode, writeStatus: okStatus, writeAudit: failingAudit });
      assert(
        'expect(result.statusPersisted).toBe(false)',
        r.statusPersisted === false,
        `expected statusPersisted false, received ${r.statusPersisted} (status advanced with no audit record)`,
      );
      assert(
        'expect(result.error).toMatch(/rolled back/i)',
        typeof r.error === 'string' && /rolled back/i.test(r.error),
        'expected a surfaced rollback error, received none (failure was swallowed)',
      );
    },
  },
  {
    name: 'step completion requires confirmed audit log entry',
    file: 'src/lib/runStatusHandler.test.js',
    async run(mode) {
      const r = await completeStep({ mode, writeStatus: okStatus, writeAudit: failingAudit });
      const compliant = r.compliant && r.statusPersisted === r.auditPersisted;
      assert(
        'expect(completionIsCompliant).toBe(true)',
        compliant === true,
        'status advanced without a matching audit entry — FedRAMP High AU-2 violation',
      );
    },
  },
];

/**
 * Run all scenarios for a mode.
 * @returns {Promise<Array<{name,file,passed,assertion?,detail?,durationMs}>>}
 */
export async function runScenarios(mode) {
  const out = [];
  for (const s of SCENARIOS) {
    const name = typeof s.name === 'function' ? s.name(mode) : s.name;
    try {
      await s.run(mode);
      out.push({ name, file: s.file, passed: true, durationMs: jitter() });
    } catch (err) {
      out.push({
        name,
        file: s.file,
        passed: false,
        assertion: err.assertion,
        detail: err.message,
        durationMs: jitter(),
      });
    }
  }
  return out;
}

function jitter() {
  return Math.round(2 + Math.random() * 9);
}

export const SCENARIO_COUNT = SCENARIOS.length;
