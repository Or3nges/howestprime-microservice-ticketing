import { OrderByOrderIdQueryData } from 'Howestprime.Ticketing/Application/Contracts/Data/OrderByOrderIdQueryData.ts';
import { Optional } from '@domaincrafters/std';

export interface GetOrderByIdQuery {
    fetch(orderId: string): Promise<Optional<OrderByOrderIdQueryData>>;
}
