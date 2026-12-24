import type { WorkflowEvent } from "../models/WorkflowEvent";

// Strategy: each template builds its own text from the event.
export interface MessageTemplate {
  render(event: WorkflowEvent): string;
}
