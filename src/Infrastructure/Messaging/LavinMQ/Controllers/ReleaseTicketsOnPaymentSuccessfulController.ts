import { UseCase } from '@domaincrafters/application';
import { Guard } from '@domaincrafters/std';
import { AmqpController } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';
import { ReleaseTicketsInput } from 'Howestprime.Ticketing/Application/Ticketing/Order/mod.ts';
import { PaymentSuccessfulData } from 'Howestprime.Ticketing/Application/Contracts/Data/PaymentSuccessfulData.ts';

export class ReleaseTicketsOnPaymentSuccessfulController implements AmqpController<PaymentSuccessfulData> {
    private readonly releaseTicketsUseCase: UseCase<ReleaseTicketsInput, void>;

    constructor(releaseTicketsUseCase: UseCase<ReleaseTicketsInput, void>) {
        this.releaseTicketsUseCase = releaseTicketsUseCase;
    }

    async handle(message: PaymentSuccessfulData): Promise<void> {
        console.log('[ReleaseTicketsCtrl] Received PaymentSuccessful event:', JSON.stringify(message, null, 2));
        this.validateMessage(message);

        const input: ReleaseTicketsInput = {
            orderId: message.orderId,
        };

        try {
            await this.releaseTicketsUseCase.execute(input);
            console.log(`[ReleaseTicketsCtrl] ReleaseTickets use case executed successfully for Order ID ${message.orderId}.`);
        } catch (error) {
            console.error(`[ReleaseTicketsCtrl] Error executing ReleaseTickets use case for Order ID ${message.orderId}:`, error);
            throw error;
        }
    }

    private validateMessage(message: PaymentSuccessfulData): void {
        Guard.check(message.orderId, 'PaymentSuccessfulData.orderId').againstEmpty(); // UUID validation would need custom implementation
        Guard.check(message.paymentId, 'PaymentSuccessfulData.paymentId').againstEmpty();
        Guard.check(message.bookingId, 'PaymentSuccessfulData.bookingId').againstEmpty();
        console.log('[ReleaseTicketsCtrl] PaymentSuccessful event message validated.');
    }
}