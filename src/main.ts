import { EmailChannel } from "./channels/EmailChannel";
import { CartItem } from "./models/CartItem";
import type { WorkflowEvent } from "./models/WorkflowEvent";
import { EventBus } from "./services/EventBus";
import { NotificationService } from "./services/NotificationService";
import { Workflow } from "./services/Workflow";
import { DelayStep } from "./steps/DelayStep";
import { SendMessageStep } from "./steps/SendMessageStep";
import { CartAbandonedTemplate } from "./templates/CartAbandonedTemplate";
import { OrderPlacedTemplate } from "./templates/OrderPlacedTemplate";

const bus = new EventBus();
const notificationService = new NotificationService();
const emailChannel = new EmailChannel();

// The merchant composes workflows from steps.
const sendCartEmail = new SendMessageStep(new CartAbandonedTemplate(), emailChannel, notificationService);
const sendOrderEmail = new SendMessageStep(new OrderPlacedTemplate(), emailChannel, notificationService);

// Short delays so the demo finishes quickly.
const remindLater = new Workflow("remind-later", [new DelayStep(2000), sendCartEmail]);
const remindSoon = new Workflow("remind-soon", [new DelayStep(1000), sendCartEmail]);
const orderConfirmation = new Workflow("order-confirmation", [sendOrderEmail]);

bus.subscribe("cart_abandoned", remindLater);
bus.subscribe("cart_abandoned", remindSoon);
bus.subscribe("order_placed", orderConfirmation);

const contact = { name: "Asha", email: "asha@example.com" };

const cartAbandoned: WorkflowEvent = {
  id: "E1",
  name: "cart_abandoned",
  contact,
  payload: { cartId: "C1", items: [new CartItem("Shoes", 1), new CartItem("Socks", 2)] },
};

const orderPlaced: WorkflowEvent = {
  id: "E2",
  name: "order_placed",
  contact,
  payload: { orderId: "O1" },
};

console.log("--- Cart abandoned: two workflows in parallel ---");
await bus.publish(cartAbandoned);

console.log("--- Order placed ---");
await bus.publish(orderPlaced);

console.log("--- Same order event again ---");
await bus.publish(orderPlaced);

console.log("--- Contact without email ---");
await bus.publish({ ...orderPlaced, id: "E3", contact: { name: "Ravi" } });

console.log("--- Two workflows with the same id on one event ---");
try {
  bus.subscribe("order_placed", new Workflow("order-confirmation", [sendOrderEmail]));
} catch (error) {
  console.log("Rejected:", (error as Error).message);
}

console.log("--- Unknown event name ---");
await bus.publish({ ...orderPlaced, id: "E4", name: "order_placd" });

console.log("--- Empty event id ---");
try {
  await bus.publish({ ...orderPlaced, id: "" });
} catch (error) {
  console.log("Rejected:", (error as Error).message);
}

console.log("--- Empty workflow id ---");
try {
  new Workflow("", [sendOrderEmail]);
} catch (error) {
  console.log("Rejected:", (error as Error).message);
}

console.log("--- Bad cart qty ---");
try {
  new CartItem("Shoes", -1);
} catch (error) {
  console.log("Rejected:", (error as Error).message);
}
