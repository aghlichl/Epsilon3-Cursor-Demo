// =============================================================================
// runStatusHandler.js
//
// Owns the write path that runs when an operator marks a procedure step
// complete. Two concerns must both be durably persisted:
//
//   1. The step status update      (operational state)
//   2. The audit log entry         (FedRAMP High compliance record)
//
// Under FedRAMP High (NIST 800-53 AU-2 / AU-9), every status transition on a
// controlled procedure MUST produce a corresponding, persisted audit record.
// A status change without a matching audit entry is a compliance violation,
// not merely a dropped UI event.
//
// `completeStep` runs in one of two modes so the behavior can be flipped live:
//   - 'buggy' : the original implementation (see BUG note below)
//   - 'fixed' : the corrected, sequenced implementation
// =============================================================================

export const ROLLBACK_ERROR =
  'Audit log write failed — status update rolled back (FedRAMP High AU-9)';

/**
 * Persist a step completion.
 *
 * @param {object}   opts
 * @param {'buggy'|'fixed'} opts.mode
 * @param {() => Promise<any>} opts.writeStatus  Persists the operational status.
 * @param {() => Promise<any>} opts.writeAudit   Persists the compliance audit entry.
 * @param {(state: string) => void} [opts.onState] Optional state-machine callback
 *        used by the UI to drive the Pending → Saving → Audit Logged → Confirmed
 *        transition visuals. Not used by the buggy path (it has no such states).
 *
 * @returns {Promise<{statusPersisted: boolean, auditPersisted: boolean, compliant: boolean, error?: string}>}
 */
export async function completeStep({ mode, writeStatus, writeAudit, onState }) {
  if (mode === 'buggy') {
    return completeStepBuggy({ writeStatus, writeAudit });
  }
  return completeStepFixed({ writeStatus, writeAudit, onState });
}

// -----------------------------------------------------------------------------
// BUG: status and audit writes are fired together with Promise.all and the
// audit failure is swallowed. The status update resolves (and the UI paints
// "complete") even when the audit write rejects. The result: the operational
// state advances with NO persisted audit record — a silent compliance gap.
// -----------------------------------------------------------------------------
async function completeStepBuggy({ writeStatus, writeAudit }) {
  let auditPersisted = true;

  // Both writes are kicked off simultaneously. The audit rejection is caught
  // and discarded so it never propagates to the caller or the UI.
  const results = await Promise.all([
    writeStatus(),
    writeAudit().catch(() => {
      auditPersisted = false; // observed locally, but never surfaced
    }),
  ]);
  void results;

  // The frontend reports success unconditionally — this is the silent failure.
  return {
    statusPersisted: true,
    auditPersisted,
    compliant: false, // by construction: status can advance without an audit row
  };
}

// -----------------------------------------------------------------------------
// FIX: writes are SEQUENCED. The audit entry is written first; the status
// update only persists after the audit write confirms. If the audit write
// fails, we never touch status, and we surface a visible error to the operator.
// No code path can advance operational state without a confirmed audit record.
// -----------------------------------------------------------------------------
async function completeStepFixed({ writeStatus, writeAudit, onState }) {
  onState?.('saving');

  try {
    // 1. Compliance record first. If this rejects, we bail before any status write.
    await writeAudit();
    onState?.('audit-logged');
  } catch (err) {
    // Audit failed → operational state is left untouched (effectively rolled back)
    // and the error is surfaced rather than swallowed.
    onState?.('error');
    return {
      statusPersisted: false,
      auditPersisted: false,
      compliant: true, // invariant held: no status change without an audit entry
      error: ROLLBACK_ERROR,
    };
  }

  // 2. Audit confirmed — now and only now do we persist the status update.
  await writeStatus();
  onState?.('confirmed');

  return {
    statusPersisted: true,
    auditPersisted: true,
    compliant: true,
  };
}
