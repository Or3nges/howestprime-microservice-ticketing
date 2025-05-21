import {
    Payment,
    PaymentId,
    PaymentProcessingStatus,
} from 'Howestprime.Ticketing/Domain/Payment/mod.ts';
import { OrderId } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { BookingId } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { Document } from '@mongodb';
import {
    DocumentMapper,

} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

export class PaymentDocumentMapper implements DocumentMapper<Payment> {
    toDocument(payment: Payment): Document {
        const doc: Document = {
            _id: payment.id.value,
            orderId: payment.orderId.value,
            bookingId: payment.bookingId.value,
            amount: payment.amount,
            paymentMethod: payment.paymentMethod,
            status: payment.status.valueOf(), 
        };
        if (payment.externalId) doc.externalId = payment.externalId;
        if (payment.failureReason) doc.failureReason = payment.failureReason;
        if (payment.processedAt) doc.processedAt = payment.processedAt; 
        return doc;
    }

    reconstitute(document: Document): Payment {
        const payment = new Payment(
            PaymentId.create(document._id as string),
            OrderId.create(document.orderId as string),
            BookingId.create(document.bookingId as string),
            document.amount as number,
            document.paymentMethod as string,
            document.status as PaymentProcessingStatus,
        );


        if (document.externalId) {
            (payment as any)._externalId = document.externalId as string;
        }
        if (document.failureReason) {
            (payment as any)._failureReason = document.failureReason as string;
        }
        if (document.processedAt) {
            (payment as any)._processedAt = new Date(document.processedAt as string | Date);
        }
        return payment;
    }
}