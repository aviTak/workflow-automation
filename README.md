# Event Driven Automation

A merchant builds workflows from simple blocks: an event that starts it, then delays and messages in any order.

Example: `cart_abandoned` -> wait -> email the items left in the cart.

## Run
```
npm install
npm run dev
```
The demo in `src/main.ts` runs every scenario and prints the result. Delays are 1 to 2 seconds so it finishes quickly.

## How it works
- `EventBus` calls every workflow subscribed to an event (Observer).
- `Workflow` runs its steps in order. Workflows run in parallel and do not block each other.
- `SendMessageStep` combines a template and a channel (Strategy). Email is the only channel for now.
- `NotificationService` tracks the status of each message and skips repeats.

## Extending it
- New channel: one class that implements `Channel`.
- New message: one class that implements `MessageTemplate`.
- New kind of step: one class that implements `Step`.

## Known limits
- Events are published from code. There is no HTTP endpoint; a controller would call `EventBus.publish`.
- Channels print to the console instead of calling a real provider.
- Everything is in memory, so waiting workflows are lost on restart and the notification map keeps growing.
- Failed messages are not retried.
- If event data is missing (e.g. no order id), that workflow stops and the error is logged, but no FAILED notification is saved.
- There is no send timeout, so a provider that hangs would block that workflow.
- A cart reminder still goes out if the user orders during the delay.
- Repeats are matched by event id, so the same cart sent with a new event id is messaged again.

Requirements, diagrams and tradeoffs are in [design.md](design.md).
