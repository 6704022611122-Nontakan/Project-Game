/**
 * Chronicles of Aetheria - Choice Resolution & Idempotency Engine
 * Provides atomic locks, FSM lifecycle guards, and duplicate prevention
 * for Story Choices, Stage Choices, and Co-op Decisions.
 */

export type ChoiceResolutionState = 'IDLE' | 'SELECTING' | 'RESOLVING' | 'RESOLVED';

export interface ChoiceResolutionRecord {
  contextId: string; // e.g. nodeId, stageId, eventId
  choiceId: string;
  resolvedAt: number;
}

export class ChoiceResolutionEngine {
  private static currentState: ChoiceResolutionState = 'IDLE';
  private static activeLockKey: string | null = null;
  private static lockAcquiredAt: number = 0;
  private static resolutionLedger: Map<string, number> = new Map();
  private static LOCK_TIMEOUT_MS = 6000; // Safety fallback timeout to prevent permanent deadlock
  private static IDEMPOTENCY_WINDOW_MS = 1500; // Minimum time before identical action could ever repeat

  /**
   * Current FSM state
   */
  public static getState(): ChoiceResolutionState {
    // If lock expired due to unexpected crash/unhandled rejection, auto-recover to IDLE
    if (
      this.currentState !== 'IDLE' &&
      Date.now() - this.lockAcquiredAt > this.LOCK_TIMEOUT_MS
    ) {
      console.warn(`[ChoiceResolutionEngine] Lock timed out on key: ${this.activeLockKey}, auto-recovering to IDLE`);
      this.forceReset();
    }
    return this.currentState;
  }

  /**
   * Checks whether a choice can be initiated
   */
  public static canResolve(contextId: string, choiceId: string): boolean {
    const state = this.getState();
    if (state === 'SELECTING' || state === 'RESOLVING') {
      return false;
    }

    const key = `${contextId}:${choiceId}`;
    const lastResolved = this.resolutionLedger.get(key);
    if (lastResolved && Date.now() - lastResolved < this.IDEMPOTENCY_WINDOW_MS) {
      // Rapid duplicate click or replayed event within idempotency window
      return false;
    }

    return true;
  }

  /**
   * Atomically acquires the lock for resolving a choice
   */
  public static acquireLock(contextId: string, choiceId: string): boolean {
    if (!this.canResolve(contextId, choiceId)) {
      return false;
    }

    const key = `${contextId}:${choiceId}`;
    this.currentState = 'RESOLVING';
    this.activeLockKey = key;
    this.lockAcquiredAt = Date.now();
    return true;
  }

  /**
   * Successfully completes resolution of a choice
   */
  public static completeResolution(contextId: string, choiceId: string) {
    const key = `${contextId}:${choiceId}`;
    this.resolutionLedger.set(key, Date.now());
    this.currentState = 'RESOLVED';
    this.activeLockKey = null;

    // Reset to IDLE after a microtask so next valid choices can be made
    setTimeout(() => {
      if (this.currentState === 'RESOLVED') {
        this.currentState = 'IDLE';
      }
    }, 150);
  }

  /**
   * Releases the lock safely (e.g. on error or cancelled prompt)
   */
  public static releaseLock(contextId?: string, choiceId?: string) {
    this.currentState = 'IDLE';
    this.activeLockKey = null;
    this.lockAcquiredAt = 0;
  }

  /**
   * Force reset for testing or recovery
   */
  public static forceReset() {
    this.currentState = 'IDLE';
    this.activeLockKey = null;
    this.lockAcquiredAt = 0;
    this.resolutionLedger.clear();
  }
}
