import { Order } from 'Howestprime.Ticketing/Domain/Order/Order.ts';
import { Repository } from '@domaincrafters/domain';

export interface OrderRepository extends Repository<Order> {
}