import { RouterContext, State } from '@oak/oak';
import {
    PayOrderInput,
    PayOrderOutput,
} from 'Howestprime.Ticketing/Application/Payment/mod.ts';
import { UseCase } from '@domaincrafters/application';
import {
    RequestValidator,
    WebApiController,
    WebApiResult,
    Rule,
} from 'Howestprime.Ticketing/Infrastructure/WebApi/Shared/mod.ts';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';
import { PayOrderRequest } from 'Howestprime.Ticketing/Infrastructure/WebApi/Controllers/Requests/PayOrderRequest.ts';


export class PayOrderController implements WebApiController {
    private readonly _payOrderUseCase: UseCase<PayOrderInput, PayOrderOutput>;

    constructor(payOrderUseCase: UseCase<PayOrderInput, PayOrderOutput>) {
        this._payOrderUseCase = payOrderUseCase;
    }

    async handle(ctx: RouterContext<string, Record<string, string>, State>): Promise<void> {
        const orderIdFromPath = ctx.params.orderId;

        console.log(`[PayOrderController] Handling POST /orders/${orderIdFromPath}/payments request...`);


        this.validatePathParams({ orderId: orderIdFromPath });

        if (typeof orderIdFromPath !== 'string') {
            throw new IllegalArgumentException('Order ID is invalid or missing after validation.');
        }

        const requestBody: PayOrderRequest = await ctx.request.body.json();

        this.validateRequestBody(requestBody);

        const payOrderInput: PayOrderInput = {
            orderId: orderIdFromPath,
            paymentDetails: { 
                paymentMethod: requestBody.paymentMethod,
                cardNumber: requestBody.cardNumber,
                expiryDate: requestBody.expiryDate,
                cvv: requestBody.cvv,
            },
        };

        console.log('[PayOrderController] Calling use case with input for orderId:', payOrderInput.orderId);
        const output: PayOrderOutput = await this._payOrderUseCase.execute(payOrderInput);

        const location = `/api/orders/${orderIdFromPath}/payments/${output.paymentId}`;

        console.log(`[PayOrderController] Payment processed for order ${orderIdFromPath}. Status: ${output.status}`);
        WebApiResult.created(ctx, location);
    }

        private validatePathParams(params: { orderId: string | undefined }): void {
        const rules: Rule[] = [
            (): Guard<string> => { 
                if (params.orderId === undefined) {
                    throw new IllegalArgumentException('Order ID path parameter is missing.');
                }
                const guard = Guard.check(params.orderId, 'pathParameter.orderId').againstEmpty();
                const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
                if (!uuidRegex.test(params.orderId)) {
                    throw new IllegalArgumentException('Order ID in path is not a valid UUID format (property: orderId).');
                }
                return guard;
            }
        ];
        RequestValidator.create(rules).onValidationFailure('Invalid Order ID in path.').validate();
    }

    private validateRequestBody(body: PayOrderRequest): void {
        const rules: Rule[] = [
            () => Guard.check(body.paymentMethod, 'body.paymentMethod').againstEmpty(),
        ];

        if (body.paymentMethod === 'Credit Card') {
            rules.push(
                () => {
                    const guard = Guard.check(body.cardNumber, 'body.cardNumber').againstEmpty();
                    if (body.cardNumber.length < 13) {
                        throw new IllegalArgumentException('Card number must be at least 13 characters long (property: cardNumber).');
                    }
                    if (body.cardNumber.length > 19) {
                        throw new IllegalArgumentException('Card number cannot exceed 19 characters (property: cardNumber).');
                    }
                    return guard;
                },
                () => {
                    const guard = Guard.check(body.cvv, 'body.cvv').againstEmpty();
                    if (body.cvv.length < 3) {
                        throw new IllegalArgumentException('CVV must be at least 3 characters long (property: cvv).');
                    }
                    if (body.cvv.length > 4) {
                        throw new IllegalArgumentException('CVV cannot exceed 4 characters (property: cvv).');
                    }
                    return guard;
                },
                () => { 
                    const guard = Guard.check(body.expiryDate, 'body.expiryDate').againstEmpty();
                    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(body.expiryDate)) {
                        throw new IllegalArgumentException('Expiry date must be in MM/YY format (property: expiryDate).');
                    }
                    return guard;
                },
            );
        }

        RequestValidator.create(rules).onValidationFailure('Invalid payment request body.').validate();
        console.log('[PayOrderController] Request body validation passed.');
    }

}
