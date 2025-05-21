import { RouterBuilder } from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/mod.ts';
import { CreateOrderController } from 'Howestprime.Ticketing/Infrastructure/WebApi/Controllers/CreateOrderController.ts';
import { GetOrderByIdController } from 'Howestprime.Ticketing/Infrastructure/WebApi/Controllers/GetOrderByIdController.ts';
import { PayOrderController } from 'Howestprime.Ticketing/Infrastructure/WebApi/Controllers/PayOrderController.ts';
import { Router } from '@oak/oak';

export class Routes {
    static map(routerBuilder: RouterBuilder): Router {
        return routerBuilder
            .mapPost(CreateOrderController.name, '/api/orders')
            .mapGet(GetOrderByIdController.name, '/api/orders/:id')
            .mapPost(PayOrderController.name, '/api/orders/:orderId/payments')
            .build();
    }
}
