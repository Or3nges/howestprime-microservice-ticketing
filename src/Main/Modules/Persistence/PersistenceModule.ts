import { ServiceCollection, ServiceProvider } from '@domaincrafters/di';
import { Config } from 'Howestprime.Ticketing/Infrastructure/Shared/mod.ts';
import {
    DocumentMapper,
    MongoDbClient,
    MongoDbServices,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
import { Movie, Booking, Order } from 'Howestprime.Ticketing/Domain/mod.ts';
import {
    MovieDocumentMapper, MongoDbMovieRepository,
    BookingDocumentMapper, MongoDbBookingRepository,
    OrderDocumentMapper, MongoDbOrderRepository,
    MongoDbGetOrderByOrderIdQuery, 
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/mod.ts';
import { GetOrderByIdQuery } from 'Howestprime.Ticketing/Application/Contracts/mod.ts'; 
import { Payment } from 'Howestprime.Ticketing/Domain/mod.ts';
import {
    PaymentDocumentMapper,
    MongoDbPaymentRepository,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/mod.ts';

export class PersistenceModule {
    static add(serviceCollection: ServiceCollection, config: Config): void {
        MongoDbServices.add(config, serviceCollection);
        this.addRepositories(serviceCollection);
        this.addQueries(serviceCollection); 
    }

    private static addRepositories(serviceCollection: ServiceCollection): void {
        serviceCollection.addScoped(
            'mongoDbMovieRepository',
            async (sp: ServiceProvider) => {
                const mapper: DocumentMapper<Movie> = new MovieDocumentMapper();
                const client: MongoDbClient = (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                await client.createCollection('movies');
                return new MongoDbMovieRepository(client, mapper);
            },
        );
        serviceCollection.addScoped(
            'mongoDbBookingRepository',
            async (sp: ServiceProvider) => {
                const mapper: DocumentMapper<Booking> = new BookingDocumentMapper();
                const client: MongoDbClient = (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                await client.createCollection('bookings');
                return new MongoDbBookingRepository(client, mapper);
            },
        );
        serviceCollection.addScoped( 
            'mongoDbOrderRepository',
            async (sp: ServiceProvider) => {
                const mapper: DocumentMapper<Order> = new OrderDocumentMapper();
                const client: MongoDbClient = (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                await client.createCollection('orders');
                return new MongoDbOrderRepository(client, mapper);
            },
        );
        serviceCollection.addScoped(
            'mongoDbPaymentRepository',
            async (sp: ServiceProvider) => {
                const mapper: DocumentMapper<Payment> = new PaymentDocumentMapper();
                const client: MongoDbClient = (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                await client.createCollection('payments');
                return new MongoDbPaymentRepository(client, mapper);
            }
        );
    }
    private static addQueries(serviceCollection: ServiceCollection): void {
        serviceCollection.addScoped<GetOrderByIdQuery>(
            'getOrderByIdQuery',
            async (sp: ServiceProvider) => {
                const mongoDbClient: MongoDbClient =
                    (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                return new MongoDbGetOrderByOrderIdQuery(mongoDbClient);
            },
        );
    }
}