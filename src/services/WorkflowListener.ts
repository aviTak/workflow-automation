import type { WorkflowEvent } from "../models/WorkflowEvent";

export interface WorkflowListener {
  readonly id: string;
  onEvent(event: WorkflowEvent): Promise<void>;
}
