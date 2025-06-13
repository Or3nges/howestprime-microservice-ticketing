import { IllegalStateException } from '@domaincrafters/std';
import {
    ControllerFactory,
    WebApiController,
} from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/mod.ts';
import {
    CreateOrderController,
    GetOrderByIdController, 
    PayOrderController,
} from 'Howestprime.Ticketing/Infrastructure/WebApi/mod.ts';

import { RouterContext } from '@oak/oak';
import { ServiceProvider } from '@domaincrafters/di';
import {
    CreateOrderInput,
    CreateOrderOutput,
    GetOrderByIdQuery,
    PaymentService,  
    EventPublisher,  
    OrderRepository,
    PaymentRepository,
    UnitOfWork,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { GetOrderById, PayOrder } from 'Howestprime.Ticketing/Application/mod.ts';
import { UseCase } from '@domaincrafters/application';

export class WebApiControllerFactory implements ControllerFactory {
    private readonly _serviceProvider: ServiceProvider;

    constructor(serviceProvider: ServiceProvider) {
        this._serviceProvider = serviceProvider;
    }

    async create(ctx: RouterContext<string>): Promise<WebApiController> {
        if (!ctx.routeName) { throw new IllegalStateException('Route name is not defined'); }

        switch (ctx.routeName) {
            case 'CreateOrder':
                console.log('[WebApiControllerFactory] Creating CreateOrderController');
                return await this.createCreateOrderController();
            case 'GetOrderById':
                console.log('[WebApiControllerFactory] Creating GetOrderByIdController');
                return await this.createGetOrderByIdController();
            case 'PayOrder':
                console.log('[WebApiControllerFactory] Creating PayOrderController');
                return await this.createPayOrderController();
            default:
                throw new IllegalStateException(
                    `Controller for route name '${ctx.routeName}' is not defined in WebApiControllerFactory.`,
                );
        }
    }

    private async createCreateOrderController(): Promise<CreateOrderController> {
        const createOrderUseCase = (await this._serviceProvider.getService<UseCase<CreateOrderInput, CreateOrderOutput>>('CreateOrder')).value;
        return new CreateOrderController(createOrderUseCase);
    }

    private async createGetOrderByIdController(): Promise<GetOrderByIdController> { 
        const getOrderByIdQuery =
            (await this._serviceProvider.getService<GetOrderByIdQuery>('getOrderByIdQuery')).value;
        const getOrderByIdUseCase = new GetOrderById(getOrderByIdQuery);
        return new GetOrderByIdController(getOrderByIdUseCase);
    }

    private async createPayOrderController(): Promise<PayOrderController> { 
        const orderRepository = (await this._serviceProvider.getService<OrderRepository>('mongoDbOrderRepository')).value;
        const paymentRepository = (await this._serviceProvider.getService<PaymentRepository>('mongoDbPaymentRepository')).value;
        const paymentService = (await this._serviceProvider.getService<PaymentService>('paymentService')).value;
        const eventPublisher = (await this._serviceProvider.getService<EventPublisher>('eventPublisher')).value;
        const unitOfWork = (await this._serviceProvider.getService<UnitOfWork>('mongoDbUnitOfWork')).value;

        const payOrderUseCase = new PayOrder(
            orderRepository,
            paymentRepository,
            paymentService,
            eventPublisher,
            unitOfWork,
        );
        return new PayOrderController(payOrderUseCase);
    }
}
