export type NotificationStatus = "PENDING" | "SUCCESS" | "FAILED";

export class Notification {
  private status: NotificationStatus = "PENDING";

  constructor(
    readonly id: string,
    readonly message: string,
  ) {}

  getStatus(): NotificationStatus {
    return this.status;
  }

  markSuccess(): void {
    this.finish("SUCCESS");
  }

  markFailed(): void {
    this.finish("FAILED");
  }

  private finish(newStatus: NotificationStatus): void {
    if (this.status !== "PENDING") {
      throw new Error(`Notification ${this.id} is already ${this.status}`);
    }
    this.status = newStatus;
  }
}
