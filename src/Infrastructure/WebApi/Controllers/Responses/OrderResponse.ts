import { TicketData, CustomerData } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';

export interface OrderResponse {
    id: string;
    customer: CustomerData;
    items: TicketData[];
    price: number;
}