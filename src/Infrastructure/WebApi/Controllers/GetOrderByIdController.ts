import { RouterContext } from '@oak/oak';
import {
    RequestValidator,
    WebApiController,
    WebApiResult,
} from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/mod.ts';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';
import { OrderResponse } from 'Howestprime.Ticketing/Infrastructure/WebApi/Controllers/Responses/OrderResponse.ts';
import {
    GetOrderByIdInput,
    OrderByOrderIdQueryData,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { UseCase } from '@domaincrafters/application';

type ControllerRule = () => Guard<unknown>;

export class GetOrderByIdController implements WebApiController {
    private readonly _getOrderByIdUseCase: UseCase<GetOrderByIdInput, OrderByOrderIdQueryData>;

    constructor(getOrderByIdUseCase: UseCase<GetOrderByIdInput, OrderByOrderIdQueryData>) {
        this._getOrderByIdUseCase = getOrderByIdUseCase;
    }

    async handle(ctx: RouterContext<string>): Promise<void> {
        const orderIdFromPath = ctx.params.id;

        console.log(`[GetOrderByIdController] Handling GET /orders/${orderIdFromPath} request...`);

        if (orderIdFromPath === undefined) {
            throw new IllegalArgumentException('Order ID is required in the path.');
        }

        this.validateRequestParams(orderIdFromPath); 

        const input: GetOrderByIdInput = {
            orderId: orderIdFromPath, 
        };

        try {
            const orderDataFromUseCase: OrderByOrderIdQueryData = await this._getOrderByIdUseCase.execute(input);
            const response: OrderResponse = orderDataFromUseCase; 
            console.log(`[GetOrderByIdController] Order found: ${orderDataFromUseCase.id}`);
            WebApiResult.ok(ctx, response);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error(`[GetOrderByIdController] Error fetching order for ID '${input.orderId}':`, errorMessage);
            throw error;
        }
    }

    private validateRequestParams(orderId: string): void { 
        const rules: ControllerRule[] = [ 
            (): Guard<string> => { 
                const guardInstance = Guard.check(orderId, 'pathParameter.id').againstEmpty();
                const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
                if (!uuidRegex.test(orderId)) {
                    throw new IllegalArgumentException('Order ID in path is not a valid UUID format (property: id).');
                }
                return guardInstance;
            }
        ];

        RequestValidator.create(rules)
            .onValidationFailure('Invalid order ID in path.')
            .validate();

        console.log('[GetOrderByIdController] Path parameter validation passed for ID:', orderId);
    }
}