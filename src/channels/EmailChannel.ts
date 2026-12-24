import type { Contact } from "../models/Contact";
import type { Channel } from "./Channel";

export class EmailChannel implements Channel {
  async send(contact: Contact, message: string): Promise<void> {
    if (!contact.email) {
      throw new Error(`Contact ${contact.name} has no email`);
    }
    // Stands in for a real email provider call.
    console.log(`EMAIL to ${contact.email}: ${message}`);
  }
}
