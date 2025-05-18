import { CustomerData } from "Howestprime.Ticketing/Application/Contracts/mod.ts";

export interface CreateOrderRequestDto {
    bookingId: string;      
    customer: CustomerData;
}