import { ServiceCollection, ServiceProvider } from '@domaincrafters/di';
import { Config } from 'Howestprime.Ticketing/Infrastructure/Shared/mod.ts';
import {
    PaymentService,
    EventPublisher,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { OnlinePaymentService } from 'Howestprime.Ticketing/Infrastructure/Payment/OnlinePaymentService.ts';
import { LavinMQEventPublisher } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Publishers/LavinMQEventPublisher.ts';
import { AmqpBroker } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/Amqp/mod.ts';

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
    }
}