import { UseCase } from '@domaincrafters/application';
import {
    GetOrderByIdQuery,
    OrderByOrderIdQueryData,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { NotFoundException, Optional } from '@domaincrafters/std';

export interface GetOrderByIdInput {
    orderId: string;
}

export class GetOrderById implements UseCase<GetOrderByIdInput, OrderByOrderIdQueryData> {
    private readonly _getOrderByIdQuery: GetOrderByIdQuery;

    constructor(getOrderByIdQuery: GetOrderByIdQuery) {
        this._getOrderByIdQuery = getOrderByIdQuery;
    }

    async execute(input: GetOrderByIdInput): Promise<OrderByOrderIdQueryData> {
        const orderDataOptional: Optional<OrderByOrderIdQueryData> =
            await this._getOrderByIdQuery.fetch(input.orderId);

        if (!orderDataOptional.isPresent) {
            throw new NotFoundException(`Order with ID ${input.orderId} not found.`);
        }

        return orderDataOptional.value;
    }
}