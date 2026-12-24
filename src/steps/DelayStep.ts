import type { WorkflowEvent } from "../models/WorkflowEvent";
import type { Step } from "./Step";

// setTimeout's limit (about 24.8 days). A longer delay would fire immediately, so we reject it.
const MAX_DELAY_MS = 2_147_483_647;

export class DelayStep implements Step {
  constructor(private durationMs: number) {
    if (!(durationMs > 0 && durationMs <= MAX_DELAY_MS)) {
      throw new Error(`Delay must be between 1 and ${MAX_DELAY_MS} ms, got ${durationMs}`);
    }
  }

  async execute(_event: WorkflowEvent, _stepKey: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, this.durationMs));
  }
}
