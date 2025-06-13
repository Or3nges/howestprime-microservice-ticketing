import { RouterBuilder } from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/mod.ts';
import { Router } from '@oak/oak';

export class Routes {
    static map(routerBuilder: RouterBuilder): Router {
        return routerBuilder
            .mapPost('CreateOrder', '/api/orders')
            .mapGet('GetOrderById', '/api/orders/:id')
            .mapPost('PayOrder', '/api/orders/:orderId/payments')
            .build();
    }
}
