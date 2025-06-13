import { Order, OrderId, OrderRepository } from 'Howestprime.Ticketing/Domain/mod.ts';
import { Optional } from '@domaincrafters/std';

export class MockOrderRepository implements OrderRepository {
    public orders: Map<string, Order> = new Map();
    public save_wasCalled_withOrder: Order | undefined;
    public byId_wasCalled_withId: OrderId | undefined;

    byId(id: OrderId): Promise<Optional<Order>> {
        this.byId_wasCalled_withId = id;
        const order: Order | undefined = this.orders.get(id.value); 
        return Promise.resolve(Optional.ofNullable<Order>(order));
    }

    save(entity: Order): Promise<void> {
        this.save_wasCalled_withOrder = entity;
        this.orders.set(entity.id.value, entity);
        return Promise.resolve();
    }

    remove(_entity: Order): Promise<void> {
        this.orders.delete(_entity.id.value);
        return Promise.resolve();
    }

    reset(): void {
        this.orders.clear();
        this.save_wasCalled_withOrder = undefined;
        this.byId_wasCalled_withId = undefined;
    }

    add(order: Order): void {
        this.orders.set(order.id.value, order);
    }
}
