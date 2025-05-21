import { Payment, PaymentId, PaymentRepository } from 'Howestprime.Ticketing/Domain/mod.ts';
import { Optional } from '@domaincrafters/std';

export class MockPaymentRepository implements PaymentRepository {
    public payments: Map<string, Payment> = new Map();
    public save_wasCalled_withPayment: Payment | undefined;
    public byId_wasCalled_withId: PaymentId | undefined;

    byId(id: PaymentId): Promise<Optional<Payment>> {
        this.byId_wasCalled_withId = id;
        const payment: Payment | undefined = this.payments.get(id.value);
        return Promise.resolve(Optional.ofNullable<Payment>(payment));
    }

    save(entity: Payment): Promise<void> {
        this.save_wasCalled_withPayment = entity;
        this.payments.set(entity.id.value, entity);
        return Promise.resolve();
    }

    remove(_entity: Payment): Promise<void> {
        this.payments.delete(_entity.id.value);
        return Promise.resolve();
    }

    reset(): void {
        this.payments.clear();
        this.save_wasCalled_withPayment = undefined;
        this.byId_wasCalled_withId = undefined;
    }

    add(payment: Payment): void {
        this.payments.set(payment.id.value, payment);
    }
}