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
    private readonly _movieRepository?: MovieRepository;
    private readonly _unitOfWork: UnitOfWork;

    constructor(
        bookingRepository: BookingRepository,
        movieRepositoryOrUnitOfWork: MovieRepository | UnitOfWork,
        unitOfWork?: UnitOfWork,
    ) {
        this._bookingRepository = bookingRepository;
        if (unitOfWork) {
            this._movieRepository = movieRepositoryOrUnitOfWork as MovieRepository;
            this._unitOfWork = unitOfWork;
        } else {
            this._unitOfWork = movieRepositoryOrUnitOfWork as UnitOfWork;
        }
    }

    async execute(input: SaveOpenedBookingInput): Promise<void> {
        await this._unitOfWork.do(async () => {
            const mId = MovieId.create(input.movieId);
            if (this._movieRepository) {
                const movieOpt = await this._movieRepository.byId(mId);
                if (!movieOpt.isPresent) {
                    throw new NotFoundException(`Movie with ID ${mId.value} not found.`);
                }
            }

            const bookingId = BookingId.create(input.bookingId);
            const startTime = new Date(input.time);


            await this._bookingRepository.byId(bookingId);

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
                mId,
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