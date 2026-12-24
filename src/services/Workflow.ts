import type { WorkflowEvent } from "../models/WorkflowEvent";
import type { Step } from "../steps/Step";
import type { WorkflowListener } from "./WorkflowListener";

export class Workflow implements WorkflowListener {
  constructor(
    readonly id: string,
    private steps: Step[],
  ) {
    if (!id) {
      throw new Error("Workflow id is required");
    }
    if (steps.length === 0) {
      throw new Error(`Workflow ${id} must have at least one step`);
    }
  }

  async onEvent(event: WorkflowEvent): Promise<void> {
    for (const [index, step] of this.steps.entries()) {
      const stepKey = `${event.id}:${this.id}:${index + 1}`;
      await step.execute(event, stepKey);
    }
  }
}
