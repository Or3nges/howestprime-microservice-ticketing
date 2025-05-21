import { TicketingDomainEvent } from 'Howestprime.Ticketing/Domain/TicketingDomainEvent.ts';

export interface EventPublisher {
    publish(event: TicketingDomainEvent): Promise<void>;
    publishAll(events: TicketingDomainEvent[]): Promise<void>;
}