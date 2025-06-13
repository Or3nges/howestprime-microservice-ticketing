import { Router, RouterMiddleware } from '@oak/oak';
import { IllegalStateException } from '@domaincrafters/std';
import { HttpMethod } from 'jsr:@oak/commons@^1.0/method';
import { RouteHandler } from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/Contracts/RouteHandler.ts';

export class RouterBuilder {
    private readonly _router: Router = new Router();
    private _routeHandler: RouteHandler | undefined;

    build(): Router {
        return this._router;
    }

    mapGet(
        routeName: string,
        routePath: string,
        middlewares?: RouterMiddleware<string>[],
    ): this {
        return this.mapRoute('GET', routeName, routePath, middlewares);
    }

    mapPost(
        routeName: string,
        routePath: string,
        middlewares?: RouterMiddleware<string>[],
    ): this {
        this.mapRoute('POST', routeName, routePath, middlewares);

        return this;
    }

    private mapRoute(
        method: HttpMethod,
        routeName: string,
        routePath: string,
        middlewares?: RouterMiddleware<string>[],
    ): this {
        const selectedMiddlewares: RouterMiddleware<string>[] = middlewares || [];

        if (this._routeHandler) {
            selectedMiddlewares.push(this._routeHandler.handle.bind(this._routeHandler));
        }

        if (selectedMiddlewares.length === 0) {
            throw new IllegalStateException(`No rout handler for route ${routeName}`);
        }

        switch (method) {
            case 'GET':
                this._router.get(routeName, routePath, ...selectedMiddlewares);
                break;
            case 'POST':
                this._router.post(routeName, routePath, ...selectedMiddlewares);
                break;
            case 'PUT':
                this._router.put(routeName, routePath, ...selectedMiddlewares);
                break;
            case 'DELETE':
                this._router.delete(routeName, routePath, ...selectedMiddlewares);
                break;
            default:
                throw new IllegalStateException(`Unsupported HTTP method: ${method}`);
        }

        console.log(`Added route ${method} ${routePath} with name ${routeName}`);
        return this;
    }

    public addRouteHandler(routeHandler: RouteHandler): void {
        this._routeHandler = routeHandler;
    }
}
