import { Booking } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { Ticket, TicketMovieDetails } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { MovieRepository } from 'Howestprime.Ticketing/Domain/Movie/mod.ts';
import { NotFoundException } from '@domaincrafters/std';

export const TICKET_PRICES = {
    standard: 12,
    discounted: 9,
};

export class CreateTicketsFromBooking {
    private readonly _movieRepository: MovieRepository;

    constructor(movieRepository: MovieRepository) {
        this._movieRepository = movieRepository;
    }

    public async execute(booking: Booking): Promise<Ticket[]> {
        if (!booking) {
            throw new Error('Booking cannot be null or undefined to create tickets.');
        }
        if (booking.seats.length === 0) {
            return [];
        }

        const movieOptional  = await this._movieRepository.byId(booking.movieId);
        if (!movieOptional.isPresent) {
            throw new NotFoundException(`Movie with ID ${booking.movieId.value} not found, cannot create tickets.`);
        }
        const movie = movieOptional.value;
        const ticketMovieDetails: TicketMovieDetails = {
            id: movie.id,
            title: movie.title,
            duration: movie.duration,
            genres: [...movie.genres],
            poster: movie.poster,
        };

        const tickets: Ticket[] = [];
        let standardTicketsToGenerate = booking.standardVisitors;
        let discountedTicketsToGenerate = booking.discountedVisitors;

        for (const seat of booking.seats) {
            let price: number;
            if (standardTicketsToGenerate > 0) {
                price = TICKET_PRICES.standard;
                standardTicketsToGenerate--;
            } else if (discountedTicketsToGenerate > 0) {
                price = TICKET_PRICES.discounted;
                discountedTicketsToGenerate--;
            } else {
                throw new Error('Mismatch between number of seats and visitor counts.');
            }
            tickets.push(
                Ticket.create(price, ticketMovieDetails, seat, booking.startTime),
            );
        }
        return tickets;
    }
}
