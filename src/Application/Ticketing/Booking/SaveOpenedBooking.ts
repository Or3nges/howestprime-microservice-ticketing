import { UseCase } from '@domaincrafters/application';
import {
    BookingRepository,
    MovieRepository,
    UnitOfWork,
    BookingOpenedEventData,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { Booking, BookingId, Seat, MovieId } from 'Howestprime.Ticketing/Domain/mod.ts';
import { NotFoundException } from '@domaincrafters/std';

export type SaveOpenedBookingInput = BookingOpenedEventData;

export class SaveOpenedBooking implements UseCase<SaveOpenedBookingInput, void> {
    private readonly _bookingRepository: BookingRepository;
    private readonly _movieRepository: MovieRepository;
    private readonly _unitOfWork: UnitOfWork;

    constructor(
        bookingRepository: BookingRepository,
        movieRepository: MovieRepository,
        unitOfWork: UnitOfWork,
    ) {
        this._bookingRepository = bookingRepository;
        this._movieRepository = movieRepository;
        this._unitOfWork = unitOfWork;
    }

    async execute(input: SaveOpenedBookingInput): Promise<void> {
        await this._unitOfWork.do(async () => {
            const movieId = MovieId.create(input.movieId);
            const movie = await this._movieRepository.byId(movieId);

            if (!movie.isPresent) {
                throw new NotFoundException(`Movie with ID ${movieId.value} not found.`);
            }

            const bookingId = BookingId.create(input.bookingId);
            const startTime = new Date(input.time);

            const totalVisitors = input.standardVisitors + input.discountedVisitors;
            if (input.seatNumbers.length === 0 && totalVisitors > 0) {
                for (let i = 1; i <= totalVisitors; i++) {
                    input.seatNumbers.push(`S${i}`);
                }
            }

            const seats: Seat[] = input.seatNumbers.map((seatIdentifier) => {
                return Seat.create(input.room, seatIdentifier); 
            });

            const booking = Booking.create(
                bookingId,
                movieId,
                input.room,
                startTime,
                input.standardVisitors,
                input.discountedVisitors,
                seats,
            );

            await this._bookingRepository.save(booking);
        });
        console.log(`Booking with ID ${input.bookingId} saved successfully via SaveOpenedBooking use case.`);
    }
}