import { ServiceCollection, ServiceProvider } from '@domaincrafters/di';
import { Config } from 'Howestprime.Ticketing/Infrastructure/Shared/mod.ts';
import {
    DocumentMapper,
    MongoDbClient,
    MongoDbServices,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
import { Movie, Booking } from 'Howestprime.Ticketing/Domain/mod.ts'; 
import {
    MovieDocumentMapper,
    MongoDbMovieRepository,
    BookingDocumentMapper, 
    MongoDbBookingRepository, 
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
                const movieMapper: DocumentMapper<Movie> = new MovieDocumentMapper();
                const mongoDbClient: MongoDbClient =
                    (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                return new MongoDbMovieRepository(mongoDbClient, movieMapper);
            },
        );

        serviceCollection.addScoped( 
            'mongoDbBookingRepository',
            async (sp: ServiceProvider) => {
                const bookingMapper: DocumentMapper<Booking> = new BookingDocumentMapper();
                const mongoDbClient: MongoDbClient =
                    (await sp.getService<MongoDbClient>('mongoDbClient')).value;
                return new MongoDbBookingRepository(mongoDbClient, bookingMapper);
            },
        );
    }
}