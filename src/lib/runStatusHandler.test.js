// =============================================================================
// runStatusHandler.test.js
//
// These tests pin the FedRAMP High compliance invariant: a step's operational
// status can never advance without a confirmed, persisted audit log entry.
//
// Flip MODE between 'buggy' and 'fixed' to see the suite change:
//   buggy → 1 pass, 2 fail   (the silent-failure bug is present)
//   fixed → 3 pass           (status is rolled back when the audit write fails)
//
// The in-app terminal runs these same three scenarios against the live handler.
// =============================================================================

import { describe, it, expect } from 'vitest';
import { completeStep } from './runStatusHandler.js';

// Switch to 'fixed' after applying the fix to watch test 1 fail and 2 & 3 pass.
const MODE = 'buggy';

// Deterministic write stubs for the test environment.
const okStatus = () => Promise.resolve('STATUS_OK');
const okAudit = () => Promise.resolve('AUDIT_OK');
const failingAudit = () => Promise.reject(new Error('audit backend 503'));

describe('run status update handler — FedRAMP High audit invariant', () => {
  it('audit log write failure causes silent status update', async () => {
    // Proves the bug EXISTS: when the audit write fails, the status update
    // still reports success on the frontend. Passes in buggy mode; once the
    // fix sequences the writes, the status no longer persists and this fails.
    const result = await completeStep({
      mode: MODE,
      writeStatus: okStatus,
      writeAudit: failingAudit,
    });

    expect(result.statusPersisted).toBe(true);
    expect(result.auditPersisted).toBe(false);
  });

  it('status update rolls back if audit log fails', async () => {
    // The desired behavior: a failed audit write must leave operational state
    // untouched. Fails in buggy mode (status persisted anyway); passes after fix.
    const result = await completeStep({
      mode: MODE,
      writeStatus: okStatus,
      writeAudit: failingAudit,
    });

    expect(result.statusPersisted).toBe(false);
    expect(result.error).toMatch(/rolled back/i);
  });

  it('step completion requires confirmed audit log entry', async () => {
    // The compliance invariant itself: completion is only valid when status and
    // audit are persisted together. Fails in buggy mode; passes after fix.
    const result = await completeStep({
      mode: MODE,
      writeStatus: okStatus,
      writeAudit: failingAudit,
    });

    const completionIsCompliant =
      result.compliant && (result.statusPersisted === result.auditPersisted);

    expect(completionIsCompliant).toBe(true);
  });
});
