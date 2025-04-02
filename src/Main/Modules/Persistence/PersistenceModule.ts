import { ServiceCollection, ServiceProvider } from '@domaincrafters/di';

import {
    MongoDbClient,
    MongoDbServices,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
import { Config } from 'Howestprime.Ticketing/Infrastructure/Shared/mod.ts';

export class PersistenceModule {
    static add(serviceCollection: ServiceCollection, config: Config): void {
        MongoDbServices.add(config, serviceCollection);

        // remove this example code, don't use this as a reference
        serviceCollection.addScoped(
            'BoilePlateRepository',
            async (serviceProvider: ServiceProvider) => {
                const mongoDbClient =
                    (await serviceProvider.getService<MongoDbClient>('mongoDbClient')).getOrThrow(
                        'MongoDb client not found',
                    );

                if (!mongoDbClient) {
                    return {};
                }

                return {};
            },
        );
    }
}
