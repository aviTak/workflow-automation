# Event Driven Automation

## Goal
A merchant builds a workflow from blocks: a trigger event, then delays and messages in any order.

- `cart_abandoned` -> wait -> email "You left these in your cart: Shoes x1, Socks x2"
- `order_placed` -> email "Your order O1 is placed"

## Functional requirements
- Compose a workflow from ordered steps: delay and send message.
- Start every workflow subscribed to an event when that event is published.
- Pause a workflow for a set time, then continue with the next step.
- Send a message built from a template and the event data.
- Send by email in v1.
- Track each notification as PENDING, SUCCESS or FAILED.
- Do not send the same notification twice for a repeated event.

## Non functional requirements
- Extensible: a new channel, template or step is a new class, with no change to existing ones.
- Isolated: one slow or failing workflow does not stop the others.
- Testable: dependencies are passed in through constructors.
- Simple: in memory, single process. Data is lost on restart.

## End to end flow
```mermaid
flowchart TD
    A[main.ts publishes event] --> B[EventBus finds subscribed workflows]
    B --> C[Workflow takes next step]
    C --> D{Any step left?}
    D -- No --> E[Workflow done]
    D -- Yes --> F[Run step.execute]
    F -- DelayStep --> G[Wait with setTimeout]
    G --> C
    F -- SendMessageStep --> H[Template renders message]
    H --> I[NotificationService]
    I --> J{Id already in map?}
    J -- Yes --> K[Skip]
    K --> C
    J -- No --> L[Save as PENDING]
    L --> M[EmailChannel sends]
    M -- ok --> N[Mark SUCCESS]
    M -- error --> O[Mark FAILED]
    N --> C
    O --> C
```

1. `main.ts` publishes an event on `EventBus`.
2. `EventBus` calls every workflow subscribed to that event name.
3. `Workflow` runs its steps one by one.
4. `DelayStep` waits. `SendMessageStep` builds the text and passes it to `NotificationService`.
5. `NotificationService` skips repeats, then sends through the channel.

## Classes

### src/models
- `Contact`: name, email?, phone?
- `CartItem`: name, qty (whole number above 0)
- `WorkflowEvent`: id, name, contact, payload (orderId?, cartId?, items?)
- `Notification`: id, message, status (PENDING -> SUCCESS or FAILED)

### src/services
- `WorkflowListener` (interface): id, `onEvent(event)`
- `EventBus`: `subscribe(eventName, listener)` rejects a repeated id on the same event, `publish(event)` warns if nobody is subscribed
- `Workflow` implements `WorkflowListener`: id, ordered list of steps
- `NotificationService`: `send(id, channel, contact, message)`, holds Map of id -> Notification

### src/steps
- `Step` (interface): `execute(event, stepKey)`
- `DelayStep`: duration in ms, uses `setTimeout`
- `SendMessageStep`: template + channel + NotificationService

### src/templates
- `MessageTemplate` (interface): `render(event): string`
- `CartAbandonedTemplate`, `OrderPlacedTemplate`

### src/channels
- `Channel` (interface): `send(contact, message)`
- `EmailChannel`: reads `contact.email`, clear error if it is missing

## Demo flow (main.ts)
```mermaid
flowchart TD
    A[Cart abandoned] --> B[Wait 1s] --> C[Send cart email]
    A --> D[Wait 2s] --> E[Send cart email]
    F[Order placed] --> G[Send order email]
    H[Same order event again] --> I[Skipped]
    J[Order placed, no email] --> K[Failed]
```
The demo then tries bad inputs: same workflow id, unknown event name, empty ids and a negative qty.

## Class diagram
```mermaid
classDiagram
    class WorkflowListener {
        <<interface>>
        +id
        +onEvent(event)
    }
    class EventBus {
        -listeners: Map
        +subscribe(eventName, listener)
        +publish(event)
    }
    class Workflow {
        +id
        -steps: Step[]
        +onEvent(event)
    }
    class Step {
        <<interface>>
        +execute(event, stepKey)
    }
    class DelayStep {
        -durationMs
        +execute(event, stepKey)
    }
    class SendMessageStep {
        -template
        -channel
        -notificationService
        +execute(event, stepKey)
    }
    class MessageTemplate {
        <<interface>>
        +render(event) string
    }
    class CartAbandonedTemplate {
        +render(event) string
    }
    class OrderPlacedTemplate {
        +render(event) string
    }
    class Channel {
        <<interface>>
        +send(contact, message)
    }
    class EmailChannel {
        +send(contact, message)
    }
    class NotificationService {
        -notifications: Map
        +send(id, channel, contact, message)
    }
    class Notification {
        +id
        +message
        +status
    }
    class WorkflowEvent {
        +id
        +name
        +contact
        +payload
    }
    class Contact {
        +name
        +email?
        +phone?
    }
    class CartItem {
        +name
        +qty
    }

    WorkflowListener <|.. Workflow
    Step <|.. DelayStep
    Step <|.. SendMessageStep
    MessageTemplate <|.. CartAbandonedTemplate
    MessageTemplate <|.. OrderPlacedTemplate
    Channel <|.. EmailChannel

    EventBus o-- WorkflowListener
    EventBus ..> WorkflowEvent
    Workflow *-- Step
    SendMessageStep --> MessageTemplate
    SendMessageStep --> Channel
    SendMessageStep --> NotificationService
    NotificationService *-- Notification
    NotificationService ..> Channel
    WorkflowEvent --> Contact
    WorkflowEvent --> CartItem
```

## Patterns
- Observer: `EventBus` is the subject, `Workflow` is the listener.
- Strategy: `Channel` and `MessageTemplate`.

## SOLID
- Single responsibility: the template builds text, the channel delivers it, the service tracks status and repeats.
- Open/closed: SMS later = one new `SmsChannel` that reads `contact.phone`. Steps and service do not change.
- Liskov: any `Channel` or `Step` can replace another, because the caller never checks its type.
- Interface segregation: each interface has one method.
- Dependency inversion: `SendMessageStep` gets `Channel` and `MessageTemplate` through its constructor.

## Idempotency
- Notification id = event id + workflow id + step number.
- Event id and workflow id cannot be empty, or different events would look like repeats.
- If the id is already in the map, skip it. The step number lets one workflow send 2 messages.

## Tradeoffs
- `setTimeout` is simple, but waiting workflows are lost on restart.
- New wording needs a new template class. Merchants pick from ready templates.
- The repeat check is in memory, so it works for one process only.
- A failed notification stays FAILED. No retry.

## Not in v1
HTTP endpoint, SMS, retry, database, custom merchant templates.

## Build order
1. Events: `Contact`, `CartItem`, `WorkflowEvent`, `WorkflowListener`, `EventBus`
2. Workflow: `Step`, `DelayStep`, `Workflow`
3. Notifications: `Notification`, `Channel`, `EmailChannel`, `NotificationService`
4. Messages: `MessageTemplate`, 2 templates, `SendMessageStep`, full demo with a repeated event
