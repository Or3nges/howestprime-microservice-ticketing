import { MovieData } from './MovieData.ts';
import { SeatData } from './SeatData.ts';

export interface TicketData {
    id: string; 
    price: number;
    movie: MovieData;
    seat: SeatData;
    date: string; 
    pauseTreshold?: number;
}