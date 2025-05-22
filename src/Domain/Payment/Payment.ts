import { Entity, UUIDEntityId } from '@domaincrafters/domain';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';
import { OrderId } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { BookingId } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';

export enum PaymentProcessingStatus {
    Pending = 'pending',
    Successful = 'successful',
    Failed = 'failed',
}

export class PaymentId extends UUIDEntityId {
    private constructor(id?: string) {
        super(id);
    }
    static create(id?: string): PaymentId {
        return new PaymentId(id);
    }
}

export class Payment extends Entity {
    private _orderId: OrderId;
    private _bookingId: BookingId;
    private _amount: number;
    private _paymentMethod: string;
    private _status: PaymentProcessingStatus;
    private _externalId?: string;
    private _failureReason?: string;
    private _processedAt?: Date;

    constructor(
        id: PaymentId,
        orderId: OrderId,
        bookingId: BookingId,
        amount: number,
        paymentMethod: string,
        status: PaymentProcessingStatus = PaymentProcessingStatus.Pending,
    ) {
        super(id);
        this._orderId = orderId;
        this._bookingId = bookingId;
        this._amount = amount;
        this._paymentMethod = paymentMethod;
        this._status = status;
        this.validateState();
    }

    static create(
        orderId: OrderId,
        bookingId: BookingId,
        amount: number,
        paymentMethod: string,
        id?: PaymentId,
    ): Payment {
        return new Payment(id || PaymentId.create(), orderId, bookingId, amount, paymentMethod);
    }

    override get id(): PaymentId { return this._id as PaymentId; }
    get orderId(): OrderId { return this._orderId; }
    get bookingId(): BookingId { return this._bookingId; }
    get amount(): number { return this._amount; }
    get paymentMethod(): string { return this._paymentMethod; }
    get status(): PaymentProcessingStatus { return this._status; }
    get externalId(): string | undefined { return this._externalId; }
    get failureReason(): string | undefined { return this._failureReason; }
    get processedAt(): Date | undefined { return this._processedAt; }

    public markAsSuccessful(externalId: string): void {
        if (this._status !== PaymentProcessingStatus.Pending) {
            throw new IllegalArgumentException(`Payment ${this.id.value} cannot be marked successful from status ${this._status}.`);
        }
        this._status = PaymentProcessingStatus.Successful;
        this._externalId = externalId;
        this._processedAt = new Date();
        this._failureReason = undefined;
    }

    public markAsFailed(reason: string, externalId?: string): void {
         if (this._status !== PaymentProcessingStatus.Pending) {
            if (this._status === PaymentProcessingStatus.Successful) {
                 throw new IllegalArgumentException(`Payment ${this.id.value} is already successful, cannot mark as failed.`);
            }
        }
        this._status = PaymentProcessingStatus.Failed;
        this._failureReason = reason;
        if (externalId) this._externalId = externalId;
        this._processedAt = new Date();
    }

    public reconstituteDetails(details: {
        externalId?: string;
        failureReason?: string;
        processedAt?: Date;
    }): void {
        if (details.externalId !== undefined) this._externalId = details.externalId;
        if (details.failureReason !== undefined) this._failureReason = details.failureReason;
        if (details.processedAt !== undefined) this._processedAt = details.processedAt;
    }

    public validateState(): void {
        Guard.check(this.id.value, 'Payment.id').againstEmpty();
        Guard.check(this._orderId.value, 'Payment.orderId').againstEmpty();
        Guard.check(this._bookingId.value, 'Payment.bookingId').againstEmpty();
        Guard.check(this._amount, 'Payment.amount').againstNegative();
        Guard.check(this._paymentMethod, 'Payment.paymentMethod').againstEmpty();
        if (!Object.values(PaymentProcessingStatus).includes(this._status)) {
            throw new IllegalArgumentException(`Invalid PaymentProcessingStatus: ${this._status} (property: Payment.status).`);
        }
    }
}