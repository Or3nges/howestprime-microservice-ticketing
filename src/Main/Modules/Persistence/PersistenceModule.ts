import { ServiceCollection, ServiceProvider } from '@domaincrafters/di';
import { Config } from 'Howestprime.Ticketing/Infrastructure/Shared/mod.ts';
import {
    DocumentMapper,
    MongoDbClient,
    MongoDbServices,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
import { Movie, Booking, Order } from 'Howestprime.Ticketing/Domain/mod.ts'; 
import {
    MovieDocumentMapper,
    MongoDbMovieRepository,
    BookingDocumentMapper,
    MongoDbBookingRepository,
    OrderDocumentMapper,    
    MongoDbOrderRepository,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/mod.ts';

export class PersistenceModule {
    static add(serviceCollection: ServiceCollection, config: Config): void {
        MongoDbServices.add(config, serviceCollection);
        this.addRepositories(serviceCollection);
    }

    private static addRepositories(serviceCollection: ServiceCollection): void {
        serviceCollection.addScoped(
            'mongoDbMovieRepository',
            async (sp: ServiceProvider) => {
                const mapper: DocumentMapper<Movie> = new MovieDocumentMapper();
                const client: MongoDbClient = (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                return new MongoDbMovieRepository(client, mapper);
            },
        );
        serviceCollection.addScoped(
            'mongoDbBookingRepository',
            async (sp: ServiceProvider) => {
                const mapper: DocumentMapper<Booking> = new BookingDocumentMapper();
                const client: MongoDbClient = (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                return new MongoDbBookingRepository(client, mapper);
            },
        );
        serviceCollection.addScoped( 
            'mongoDbOrderRepository',
            async (sp: ServiceProvider) => {
                const mapper: DocumentMapper<Order> = new OrderDocumentMapper();
                const client: MongoDbClient = (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                return new MongoDbOrderRepository(client, mapper);
            },
        );
    }
}