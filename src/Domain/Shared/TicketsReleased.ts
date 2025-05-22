import { TicketingDomainEvent } from 'Howestprime.Ticketing/Domain/Shared/TicketingDomainEvent.ts';
import { TicketsReleasedEventPayloadDetails } from 'Howestprime.Ticketing/Domain/Order/mod.ts'; // Import payload details interface

export class TicketsReleased extends TicketingDomainEvent {
    constructor(
        public readonly aggregateIdValue: string, // OrderId as string
        public readonly payload: TicketsReleasedEventPayloadDetails,
        public readonly occurredAt: Date = new Date(),
    ) {
        super('TicketsReleased', occurredAt);
    }

    get aggregateId(): string {
        return this.aggregateIdValue;
    }

    toBrokerPayload(): TicketsReleasedEventPayloadDetails {
        return this.payload;
    }
}