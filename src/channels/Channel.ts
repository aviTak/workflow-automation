import type { Contact } from "../models/Contact";

// Strategy: each channel decides how to deliver and which contact field it needs.
export interface Channel {
  send(contact: Contact, message: string): Promise<void>;
}
