import { EventPublisher } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { TicketingDomainEvent } from 'Howestprime.Ticketing/Domain/Shared/TicketingDomainEvent.ts';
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

        const fullEventName = event.eventName; 

        if (typeof (event as any).toBrokerPayload === 'function') {
            payload = (event as any).toBrokerPayload();
        } else if (typeof (event as any).toPayload === 'function') {
            payload = (event as any).toPayload();
        } else {
            console.warn(`[LavinMQEventPublisher] Event ${fullEventName} does not have toBrokerPayload() or toPayload(). Using generic spread.`);
            payload = { ...event };
            delete (payload as any)._boundedContext;
            delete (payload as any)._eventName;
        }


        switch (fullEventName) {
            case 'ticketing.PaymentSuccessful':
                routingKey = 'howestprime.ticketing.PaymentSuccess'; 
                break;
            case 'ticketing.PaymentFailed':
                routingKey = 'howestprime.ticketing.PaymentFailed';
                break;
            case 'ticketing.TicketsReleased': 
                routingKey = 'howestprime.ticketing.TicketsReleased'; 
                break;
            default:
                console.warn(`[LavinMQEventPublisher] Unknown event type or no routing key mapping for: ${fullEventName}`);
                routingKey = '';
        }

        if (routingKey && Object.keys(payload).length > 0) {
            console.log(`[LavinMQEventPublisher] Publishing event '${fullEventName}' (routing as '${routingKey}') to exchange '${this._exchangeName}'`, payload);
            await this._broker.publish(this._exchangeName, routingKey, payload);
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