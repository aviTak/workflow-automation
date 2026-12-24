import type { WorkflowEvent } from "../models/WorkflowEvent";
import type { MessageTemplate } from "./MessageTemplate";

export class CartAbandonedTemplate implements MessageTemplate {
  render(event: WorkflowEvent): string {
    const items = event.payload.items ?? [];
    if (items.length === 0) {
      throw new Error(`Event ${event.id} has no cart items`);
    }
    const itemList = items.map((item) => `${item.name} x${item.qty}`).join(", ");
    return `You left these in your cart: ${itemList}`;
  }
}
