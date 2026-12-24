import type { CartItem } from "./CartItem";
import type { Contact } from "./Contact";

export interface WorkflowEvent {
  id: string;
  name: string;
  contact: Contact;
  payload: {
    orderId?: string;
    cartId?: string;
    items?: CartItem[];
  };
}
