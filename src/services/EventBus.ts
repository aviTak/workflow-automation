import type { WorkflowEvent } from "../models/WorkflowEvent";
import type { WorkflowListener } from "./WorkflowListener";

// Observer: workflows subscribe to an event name, and the bus never knows what they do.
export class EventBus {
  private listeners = new Map<string, WorkflowListener[]>();

  subscribe(eventName: string, listener: WorkflowListener): void {
    const current = this.listeners.get(eventName) ?? [];
    if (current.some((existing) => existing.id === listener.id)) {
      throw new Error(`Listener ${listener.id} is already subscribed to ${eventName}`);
    }
    this.listeners.set(eventName, [...current, listener]);
  }

  async publish(event: WorkflowEvent): Promise<void> {
    if (!event.id) {
      throw new Error(`Event ${event.name} must have an id`);
    }
    const matching = this.listeners.get(event.name) ?? [];
    if (matching.length === 0) {
      console.warn(`No workflow for event ${event.name} (${event.id})`);
    }
    await Promise.all(matching.map((listener) => this.notify(listener, event)));
  }

  // Catches the error here so one failing listener does not stop the others.
  private async notify(listener: WorkflowListener, event: WorkflowEvent): Promise<void> {
    try {
      await listener.onEvent(event);
    } catch (error) {
      console.error(`Listener failed for event ${event.id}:`, error);
    }
  }
}
