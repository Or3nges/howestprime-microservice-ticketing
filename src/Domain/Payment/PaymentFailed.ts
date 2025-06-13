import { TicketingDomainEvent } from 'Howestprime.Ticketing/Domain/Shared/TicketingDomainEvent.ts';
import { PaymentId } from 'Howestprime.Ticketing/Domain/Payment/Payment.ts';
import { OrderId } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { BookingId } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';

export class PaymentFailed extends TicketingDomainEvent {
    constructor(
        public readonly paymentId: PaymentId,
        public readonly orderId: OrderId,
        public readonly bookingId: BookingId,
        public readonly reason: string,
        public readonly occurredAt: Date = new Date(),
    ) {
        super('PaymentFailed', occurredAt);
    }


    get aggregateId(): string {
        return this.orderId.value;
    }

    toPayload(): Record<string, unknown> {
        return {
            paymentId: this.paymentId.value,
            orderId: this.orderId.value,
            bookingId: this.bookingId.value,
        };
    }
}