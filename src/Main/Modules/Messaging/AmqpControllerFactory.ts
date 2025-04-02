import { IllegalStateException } from '@domaincrafters/std';
import { ServiceProvider } from '@domaincrafters/di';
import { ConsumerContext } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/Amqp/mod.ts';

import {
    AmqpController,
    ControllerFactory,
} from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';

export class AmqpControllerFactory implements ControllerFactory {
    private readonly _serviceProvider: ServiceProvider;

    constructor(serviceProvider: ServiceProvider) {
        this._serviceProvider = serviceProvider;
    }

    create(consumerContext: ConsumerContext): Promise<AmqpController<unknown>> {
        const operationId: string = consumerContext.operationId;

        switch (operationId) {
            // remove this example code
            case 'DoThisWhenThatHappened1':
                return this.createBoilerPlateController(consumerContext);
            // remove this example code
            case 'DoThisWhenThatHappened2':
                return this.createBoilerPlateController(consumerContext);

            default:
                throw new IllegalStateException(`OperationID ${operationId} not found`);
        }
    }

    // remove this example code, don't use this as a reference
    private createBoilerPlateController(
        _consumerContext: ConsumerContext,
    ): Promise<AmqpController<unknown>> {
        if (!this._serviceProvider) {
            return Promise.resolve({} as AmqpController<unknown>);
        }
        return Promise.resolve({} as AmqpController<unknown>);
    }
}
