import { Entity, UUIDEntityId } from '@domaincrafters/domain';
import { Guard, IllegalArgumentException, IllegalStateException } from '@domaincrafters/std';
import { BookingId } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { Customer } from 'Howestprime.Ticketing/Domain/Order/Customer.ts';
import { Ticket } from 'Howestprime.Ticketing/Domain/Order/Ticket.ts';

export enum OrderStatus {
    Open = 'open',
    Confirmed = 'confirmed',
    Closed = 'closed',
    Cancelled = 'cancelled',
}

export enum PaymentStatus { 
    Pending = 'pending',
    Successful = 'successful',
    Failed = 'failed',
}

export class OrderId extends UUIDEntityId {
    private constructor(id?: string) { super(id); }
    static create(id?: string): OrderId { return new OrderId(id); }
}

export class Order extends Entity {
    private _bookingId: BookingId;
    private _customer: Customer;
    private _items: Ticket[];
    private _price: number;
    private _status: OrderStatus;
    private _paymentStatus: PaymentStatus; 
    private _agreeToTerms: boolean;

    constructor(
        id: OrderId,
        bookingId: BookingId,
        customer: Customer,
        items: Ticket[],
        price: number,
        agreeToTerms: boolean,
        status: OrderStatus = OrderStatus.Open,
        paymentStatus: PaymentStatus = PaymentStatus.Pending,
    ) {
        super(id);
        this._bookingId = bookingId;
        this._customer = customer;
        this._items = items;
        this._price = price;
        this._agreeToTerms = agreeToTerms;
        this._status = status;
        this._paymentStatus = paymentStatus; 
        this.validateState();
    }

    static create(
        bookingId: BookingId,
        customer: Customer,
        items: Ticket[],
        id?: OrderId,
        initialAgreeToTerms = true,
    ): Order {
        const calculatedPrice = items.reduce((sum, ticket) => sum + ticket.price, 0);
        const orderId = id || OrderId.create();
        return new Order(
            orderId, bookingId, customer, items, calculatedPrice, initialAgreeToTerms,
            OrderStatus.Open, PaymentStatus.Pending 
        );
    }

    override get id(): OrderId { return this._id as OrderId; }
    get bookingId(): BookingId { return this._bookingId; }
    get customer(): Readonly<Customer> { return this._customer; }
    get items(): ReadonlyArray<Ticket> { return this._items; }
    get price(): number { return this._price; }
    get status(): OrderStatus { return this._status; }
    get paymentStatus(): PaymentStatus { return this._paymentStatus; }
    get agreeToTerms(): boolean { return this._agreeToTerms; }

    public recordSuccessfulPayment(): void {
        if (this._status === OrderStatus.Cancelled) {
            throw new IllegalStateException('Cannot record successful payment for a cancelled order.');
        }
        if (this._paymentStatus === PaymentStatus.Successful) {
            console.warn(`Order ${this.id.value} payment already marked successful. No change made to Order.paymentStatus.`);
            return; 
        }
        this._paymentStatus = PaymentStatus.Successful;
        console.log(`Order ${this.id.value}: paymentStatus set to Successful.`);
        this.validateState();
    }

    public recordFailedPayment(): void {
        if (this._paymentStatus === PaymentStatus.Successful) {
            throw new IllegalStateException(`Order ${this.id.value} payment was already successful. Cannot mark as failed.`);
        }
        this._paymentStatus = PaymentStatus.Failed;

        console.log(`Order ${this.id.value}: paymentStatus set to Failed.`);
        this.validateState();
    }


    public confirmOrderInitializedByPayment(): void { 
        if (this._paymentStatus !== PaymentStatus.Successful) {
            throw new IllegalStateException("Cannot confirm order: payment was not successful.");
        }
        if (this._status === OrderStatus.Open && this._paymentStatus === PaymentStatus.Successful) {
            this._status = OrderStatus.Confirmed;
            console.log(`Order ${this.id.value}: status set to Confirmed by event listener.`);
        } else {
            console.warn(`Order ${this.id.value}: status not changed. Current status: ${this._status}, PaymentStatus: ${this._paymentStatus}`);
        }
        this.validateState();
    }

    public closeOrderAfterProcessing(): void {
        if (this._status === OrderStatus.Confirmed) {
            this._status = OrderStatus.Closed;
            console.log(`Order ${this.id.value}: status set to Closed by event listener.`);
        } else {
             throw new IllegalStateException(`Order ${this.id.value} cannot be closed from status ${this._status}.`);
        }
        this.validateState();
    }


    public validateState(): void {
        Guard.check(this.id.value, 'Order.id').againstEmpty();
        Guard.check(this._bookingId.value, 'Order.bookingId').againstEmpty();
        Guard.check(this._customer, 'Order.customer').againstNullOrUndefined();
        Guard.check(this._items, 'Order.items').againstEmpty('Order must contain at least one ticket.');
        this._items.forEach(ticket => ticket.validateState());
        Guard.check(this._price, 'Order.price').againstNegative();

        const calculatedPrice = this._items.reduce((sum, ticket) => sum + ticket.price, 0);
        if (Math.abs(this._price - calculatedPrice) > 0.001) {
            throw new IllegalArgumentException(`Order price (${this._price}) does not match sum of item prices (${calculatedPrice}).`);
        }
        if (!Object.values(OrderStatus).includes(this._status)) {
            throw new IllegalArgumentException(`Invalid OrderStatus: ${this._status} (property: Order.status).`);
        }
        if (!Object.values(PaymentStatus).includes(this._paymentStatus)) {
            throw new IllegalArgumentException(`Invalid PaymentStatus for Order: ${this._paymentStatus} (property: Order.paymentStatus).`);
        }
    }
}