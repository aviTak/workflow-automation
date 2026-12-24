import type { WorkflowEvent } from "../models/WorkflowEvent";
import type { MessageTemplate } from "./MessageTemplate";

export class OrderPlacedTemplate implements MessageTemplate {
  render(event: WorkflowEvent): string {
    const { orderId } = event.payload;
    if (!orderId) {
      throw new Error(`Event ${event.id} has no orderId`);
    }
    return `Your order ${orderId} is placed`;
  }
}
