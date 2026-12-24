import type { Channel } from "../channels/Channel";
import type { WorkflowEvent } from "../models/WorkflowEvent";
import type { NotificationService } from "../services/NotificationService";
import type { MessageTemplate } from "../templates/MessageTemplate";
import type { Step } from "./Step";

export class SendMessageStep implements Step {
  constructor(
    private template: MessageTemplate,
    private channel: Channel,
    private notificationService: NotificationService,
  ) {}

  async execute(event: WorkflowEvent, stepKey: string): Promise<void> {
    const message = this.template.render(event);
    await this.notificationService.send(stepKey, this.channel, event.contact, message);
  }
}
