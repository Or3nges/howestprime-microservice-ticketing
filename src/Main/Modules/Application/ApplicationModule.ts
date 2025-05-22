import { ServiceCollection, ServiceProvider } from '@domaincrafters/di';
import { Config } from 'Howestprime.Ticketing/Infrastructure/Shared/mod.ts';
import {
    PaymentService,
    EventPublisher,
    MovieRepository,
    OrderRepository,
    UnitOfWork,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { OnlinePaymentService } from 'Howestprime.Ticketing/Infrastructure/Payment/OnlinePaymentService.ts';
import { LavinMQEventPublisher } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Publishers/LavinMQEventPublisher.ts';
import { AmqpBroker } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/Amqp/mod.ts';
import { ReleaseTickets } from 'Howestprime.Ticketing/Application/Ticketing/Order/mod.ts';

export class ApplicationModule {
    static add(serviceCollection: ServiceCollection, _config: Config): void {
        serviceCollection.addSingleton<PaymentService>(
            'paymentService',
            async () => await new OnlinePaymentService(),
        );

        serviceCollection.addSingleton<EventPublisher>(
            'eventPublisher',
            async (sp: ServiceProvider) => {
                const broker = (await sp.getService<AmqpBroker>('amqpBroker')).value;
                return new LavinMQEventPublisher(broker);
            },
        );

        serviceCollection.addScoped(
            ReleaseTickets.name, 
            async (sp: ServiceProvider) => {
                const orderRepository = (await sp.getService<OrderRepository>('mongoDbOrderRepository')).value;
                const movieRepository = (await sp.getService<MovieRepository>('mongoDbMovieRepository')).value;
                const eventPublisher = (await sp.getService<EventPublisher>('eventPublisher')).value;
                const unitOfWork = (await sp.getService<UnitOfWork>('mongoDbUnitOfWork')).value;
                return new ReleaseTickets(orderRepository, movieRepository, eventPublisher, unitOfWork);
            },
        );
    }
}
