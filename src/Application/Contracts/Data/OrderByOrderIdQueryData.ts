import { TicketData } from 'Howestprime.Ticketing/Application/Contracts/Data/TicketData.ts';
import { CustomerData } from 'Howestprime.Ticketing/Application/Contracts/Data/CustomerData.ts';

export interface OrderByOrderIdQueryData {
    id: string; 
    customer: CustomerData;
    items: TicketData[];
    price: number; 
}