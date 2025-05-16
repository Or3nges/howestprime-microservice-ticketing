import { UseCase } from '@domaincrafters/application';
import {
    BookingRepository,
    UnitOfWork,
    BookingOpenedEventData,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { Booking, BookingId, MovieId, Seat } from 'Howestprime.Ticketing/Domain/mod.ts';

export type SaveOpenedBookingInput = BookingOpenedEventData;

export class SaveOpenedBooking implements UseCase<SaveOpenedBookingInput, void> {
    private readonly _bookingRepository: BookingRepository;
    private readonly _unitOfWork: UnitOfWork;

    constructor(
        bookingRepository: BookingRepository,
        unitOfWork: UnitOfWork,
    ) {
        this._bookingRepository = bookingRepository;
        this._unitOfWork = unitOfWork;
    }    async execute(input: SaveOpenedBookingInput): Promise<void> {
        await this._unitOfWork.do(async () => {
            const bookingId = BookingId.create(input.bookingId);
            

            await this._bookingRepository.byId(bookingId);
            
            const movieId = MovieId.create(input.movieId);
            const startTime = new Date(input.time);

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