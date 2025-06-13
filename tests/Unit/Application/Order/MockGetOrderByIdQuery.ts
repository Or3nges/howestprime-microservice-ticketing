import {
    GetOrderByIdQuery,
    OrderByOrderIdQueryData,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { Optional } from '@domaincrafters/std';

export class MockGetOrderByIdQuery implements GetOrderByIdQuery {
    public fetch_wasCalled_withOrderId: string | undefined;
    public fetch_shouldReturn: Optional<OrderByOrderIdQueryData> = Optional.empty<OrderByOrderIdQueryData>();

    fetch(orderId: string): Promise<Optional<OrderByOrderIdQueryData>> {
        this.fetch_wasCalled_withOrderId = orderId;
        return Promise.resolve(this.fetch_shouldReturn);
    }

    reset(): void {
        this.fetch_wasCalled_withOrderId = undefined;
        this.fetch_shouldReturn = Optional.empty<OrderByOrderIdQueryData>();
    }

    setFetchResult(data: OrderByOrderIdQueryData | null): void {
        this.fetch_shouldReturn = Optional.ofNullable<OrderByOrderIdQueryData>(data ?? undefined);
    }
}