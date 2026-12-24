import type { WorkflowEvent } from "../models/WorkflowEvent";

export interface Step {
  // stepKey is unique per event, workflow and step position.
  execute(event: WorkflowEvent, stepKey: string): Promise<void>;
}
