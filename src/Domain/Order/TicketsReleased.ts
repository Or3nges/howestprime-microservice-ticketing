import { TicketingDomainEvent } from 'Howestprime.Ticketing/Domain/Shared/TicketingDomainEvent.ts';
import { TicketsReleasedEventPayloadDetails } from 'Howestprime.Ticketing/Domain/Order/mod.ts';

export class TicketsReleased extends TicketingDomainEvent {
    constructor(
        public readonly orderIdValue: string, 
        public readonly payload: TicketsReleasedEventPayloadDetails, 
        public readonly occurredAt: Date = new Date(),
    ) {
        super('TicketsReleased', occurredAt); 
    }

    get aggregateId(): string {
        return this.orderIdValue;
    }

    public toBrokerPayload(): TicketsReleasedEventPayloadDetails {
        return this.payload;
    }
}