import { IllegalStateException } from '@domaincrafters/std';
import {
    ControllerFactory,
    WebApiController,
} from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/mod.ts';

import { RouterContext } from '@oak/oak';

import { ServiceProvider } from '@domaincrafters/di';
import { UnitOfWork } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';

export class WebApiControllerFactory implements ControllerFactory {
    private readonly _serviceProvider: ServiceProvider;

    constructor(serviceProvider: ServiceProvider) {
        this._serviceProvider = serviceProvider;
    }

    create(ctx: RouterContext<string>): Promise<WebApiController> {
        if (!ctx.routeName) {
            throw new IllegalStateException('Route name is not defined');
        }

        switch (ctx.routeName) {
            // remove this example code
            case 'YourController1.name':
                console.log('Creating CreateOrderController');
                return this.createBoilerPlateController();

            // remove this example code
            case 'YourController2.name':
                console.log('Creating GetOrderByOrderIdController');
                return this.createBoilerPlateController();

            default:
                throw new IllegalStateException(
                    `Controller for route ${ctx.routeName} is not defined`,
                );
        }
    }

    // remove this example code, don't use this as a reference
    private async createBoilerPlateController(): Promise<WebApiController> {
        const unitOfWork: UnitOfWork =
            (await this._serviceProvider.getService<UnitOfWork>('mongoDbUnitOfWork'))
                .getOrThrow('Unit of work not found');

        if (!unitOfWork) {
            return {} as WebApiController;
        }
        return {} as WebApiController;
    }
}
