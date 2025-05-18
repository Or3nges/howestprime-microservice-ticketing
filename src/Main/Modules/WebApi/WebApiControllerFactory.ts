import { IllegalStateException } from '@domaincrafters/std';
import {
    ControllerFactory,
    WebApiController,
} from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/mod.ts';
import { CreateOrderController } from 'Howestprime.Ticketing/Infrastructure/WebApi/mod.ts';

import { RouterContext } from '@oak/oak';
import { ServiceProvider } from '@domaincrafters/di';
import { CreateOrder } from 'Howestprime.Ticketing/Application/mod.ts'; 
import {
    BookingRepository,
    OrderRepository,
    MovieRepository, 
    UnitOfWork,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';

export class WebApiControllerFactory implements ControllerFactory {
    private readonly _serviceProvider: ServiceProvider;

    constructor(serviceProvider: ServiceProvider) {
        this._serviceProvider = serviceProvider;
    }

    async create(ctx: RouterContext<string>): Promise<WebApiController> {
        if (!ctx.routeName) {
            throw new IllegalStateException('Route name is not defined');
        }

        switch (ctx.routeName) {
            case CreateOrderController.name: 
                console.log('[WebApiControllerFactory] Creating CreateOrderController');
                return await this.createCreateOrderController();
            default:
                throw new IllegalStateException(
                    `Controller for route name '${ctx.routeName}' is not defined in WebApiControllerFactory.`,
                );
        }
    }

    private async createCreateOrderController(): Promise<CreateOrderController> {
        const bookingRepository =
            (await this._serviceProvider.getService<BookingRepository>('mongoDbBookingRepository')).value;
        const orderRepository =
            (await this._serviceProvider.getService<OrderRepository>('mongoDbOrderRepository')).value;
        const movieRepository = 
            (await this._serviceProvider.getService<MovieRepository>('mongoDbMovieRepository')).value;
        const unitOfWork =
            (await this._serviceProvider.getService<UnitOfWork>('mongoDbUnitOfWork')).value;

        const createOrderUseCase = new CreateOrder(
            bookingRepository,
            orderRepository,
            movieRepository, 
            unitOfWork,
        );
        return new CreateOrderController(createOrderUseCase);
    }
}
