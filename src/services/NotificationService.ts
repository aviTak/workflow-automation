import type { Channel } from "../channels/Channel";
import type { Contact } from "../models/Contact";
import { Notification } from "../models/Notification";

export class NotificationService {
  private notifications = new Map<string, Notification>();

  async send(id: string, channel: Channel, contact: Contact, message: string): Promise<void> {
    if (this.notifications.has(id)) {
      console.log(`SKIPPED ${id}: already handled`);
      return;
    }

    // Saved before sending, so a repeat that arrives mid-send is also skipped.
    const notification = new Notification(id, message);
    this.notifications.set(id, notification);

    try {
      await channel.send(contact, message);
      notification.markSuccess();
    } catch (error) {
      notification.markFailed();
      console.error(`Notification ${id} failed:`, (error as Error).message);
    }
    console.log(`${notification.getStatus()} ${id}`);
  }
}
