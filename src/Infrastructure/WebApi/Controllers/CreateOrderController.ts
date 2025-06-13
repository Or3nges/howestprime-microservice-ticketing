import { RouterContext } from '@oak/oak';
import {
    CreateOrderInput,
    CreateOrderOutput,
} from 'Howestprime.Ticketing/Application/Order/mod.ts';
import { UseCase } from '@domaincrafters/application';
import {
    RequestValidator,
    WebApiController,
    WebApiRequest,
    WebApiResult,
} from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/mod.ts';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';
import { CreateOrderRequestDto } from 'Howestprime.Ticketing/Infrastructure/WebApi/Controllers/Requests/CreateOrderRequest.ts';


export class CreateOrderController implements WebApiController {
    private readonly _createOrderUseCase: UseCase<CreateOrderInput, CreateOrderOutput>;

    constructor(createOrderUseCase: UseCase<CreateOrderInput, CreateOrderOutput>) {
        this._createOrderUseCase = createOrderUseCase;
    }

    async handle(ctx: RouterContext<string>): Promise<void> {
        console.log('[CreateOrderController] Handling POST /orders request...');
        const webApiRequest: WebApiRequest = await WebApiRequest.create(
            ctx,
            this.validateRequest.bind(this), 
        );

        const body: CreateOrderRequestDto = await webApiRequest.body<CreateOrderRequestDto>();

        const createOrderInput: CreateOrderInput = {
            bookingId: body.bookingId,
            customer: body.customer,
        };

        console.log('[CreateOrderController] Calling use case with input:', JSON.stringify(createOrderInput, null, 2));
        const output: CreateOrderOutput = await this._createOrderUseCase.execute(createOrderInput);

        const location = `/api/orders/${output.orderId}`;
        console.log(`[CreateOrderController] Order created. Location: ${location}`);
        WebApiResult.created(ctx, location);
    }

    private async validateRequest(ctx: RouterContext<string>): Promise<void> {
        if (!ctx.request.hasBody) {
            throw new IllegalArgumentException("Request body is missing for creating an order.");
        }
        const body: CreateOrderRequestDto = await ctx.request.body.json(); 

        console.log('[CreateOrderController] Validating request body:', JSON.stringify(body, null, 2));

        RequestValidator.create([
            () => Guard.check(body.bookingId, 'request.body.bookingId').againstEmpty(), 
            () => Guard.check(body.customer, 'request.body.customer').againstNullOrUndefined()
        ])
        .onValidationFailure('Invalid create order request.')
        .validate();
        console.log('[CreateOrderController] Request validation passed.');
    }
}