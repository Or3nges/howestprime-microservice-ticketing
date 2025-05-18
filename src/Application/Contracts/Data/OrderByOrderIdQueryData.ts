import { TicketData } from './TicketData.ts';
import { CustomerData } from './CustomerData.ts';

export interface OrderByOrderIdQueryData {
    id: string; 
    customer: CustomerData;
    items: TicketData[];
    price: number; 
}