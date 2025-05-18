import { OrderRepository } from 'Howestprime.Ticketing/Domain/Order/OrderRepository.ts';
import { Order } from 'Howestprime.Ticketing/Domain/Order/Order.ts';
import {
    DocumentMapper,
    MongoDbClient,
    MongoDbRepository,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

export class MongoDbOrderRepository extends MongoDbRepository<Order>
    implements OrderRepository {
    constructor(
        client: MongoDbClient,
        documentMapper: DocumentMapper<Order>,
    ) {
        super(client, 'orders', documentMapper); 
    }
}