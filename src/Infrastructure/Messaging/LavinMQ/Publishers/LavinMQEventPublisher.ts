import { EventPublisher } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { TicketingDomainEvent } from 'Howestprime.Ticketing/Domain/TicketingDomainEvent.ts';
import { AmqpBroker } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/Amqp/mod.ts';

export class LavinMQEventPublisher implements EventPublisher {
    private readonly _broker: AmqpBroker;
    private readonly _exchangeName: string;

    constructor(broker: AmqpBroker) {
        this._broker = broker;
        this._exchangeName = 'howestprime';
    }

    async publish(event: TicketingDomainEvent): Promise<void> {
        let routingKey = '';
        let payload: Record<string, unknown> = {};

        if (typeof (event as any).toPayload === 'function') {
            payload = (event as any).toPayload();
        } else {
            payload = { ...event };
            delete (payload as any)._boundedContext; 
            delete (payload as any)._eventName;
        }

        const fullEventName = event.eventName;

        switch (fullEventName) {
            case 'ticketing.PaymentSuccessful':
                routingKey = 'howestprime.ticketing.PaymentSuccess';

                if (typeof (event as any).toPayload !== 'function') {
                    console.warn(`Event ${fullEventName} does not have a toPayload() method, generic payload used.`);
                } else {
                     payload = (event as any).toPayload(); 
                }
                break;
            case 'ticketing.PaymentFailed':
                routingKey = 'howestprime.ticketing.PaymentFailed';
                if (typeof (event as any).toPayload !== 'function') {
                    console.warn(`Event ${fullEventName} does not have a toPayload() method, generic payload used.`);
                } else {
                     payload = (event as any).toPayload();
                }
                break;

                default:
                console.warn(`[LavinMQEventPublisher] Unknown event type or no routing key mapping for: ${fullEventName}`);
                routingKey = '';
        }

        if (routingKey && Object.keys(payload).length > 0) {
            console.log(`[LavinMQEventPublisher] Publishing event '${fullEventName}' to exchange '${this._exchangeName}' with routing key '${routingKey}'`, payload);
            await this._broker.publish(this._exchangeName, routingKey, payload);
        } else if (!routingKey) {
            console.error(`[LavinMQEventPublisher] No routing key defined or matched for event: ${fullEventName}. Event not published.`);
        } else {
             console.error(`[LavinMQEventPublisher] Payload for event ${fullEventName} is empty. Event not published.`);
        }
    }

    async publishAll(events: TicketingDomainEvent[]): Promise<void> {
        for (const event of events) {
            await this.publish(event);
        }
    }
}