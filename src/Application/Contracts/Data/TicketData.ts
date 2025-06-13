import { MovieData } from 'Howestprime.Ticketing/Application/Contracts/Data/MovieData.ts';
import { SeatData } from 'Howestprime.Ticketing/Application/Contracts/Data/SeatData.ts';

export interface TicketData {
    id: string; 
    price: number;
    movie: MovieData;
    seat: SeatData;
    date: string; 
    pauseTreshold?: number;
}