import { SaveOpenedBookingInput } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { UseCase } from '@domaincrafters/application';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';
import { AmqpController } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';

export interface BookingOpenedMessage {
    // canonical fields
    bookingId?: string;
    movieId?: string;
    room?: string;
    time?: string;
    standardVisitors?: number;
    discountedVisitors?: number;
    seatNumbers?: string[];

    // legacy fields coming from .NET service
    BookingId?: { Value: string };
    MovieEventId?: { Value: string };
    RoomName?: string;
    CreatedAt?: string;
    StandardVisitors?: number;
    DiscountVisitors?: number;
    roomId?: string;
}

export class SaveBookingWhenBookingOpenedController implements AmqpController<BookingOpenedMessage> {
    private readonly saveOpenedBookingUseCase: UseCase<SaveOpenedBookingInput, void>;

    constructor(saveOpenedBookingUseCase: UseCase<SaveOpenedBookingInput, void>) {
        this.saveOpenedBookingUseCase = saveOpenedBookingUseCase;
    }

    async handle(request: BookingOpenedMessage): Promise<void> {
        console.log('SaveBookingWhenBookingOpenedController.handle INVOKED with request:', JSON.stringify(request, null, 2));
        
        const validatedRequest = this.validateRequest(request);
        
        console.log('SaveBookingWhenBookingOpenedController: Request validated.');
        try {
            await this.saveOpenedBookingUseCase.execute(validatedRequest); 
            console.log(`SaveBookingWhenBookingOpenedController: Use case executed successfully for Booking ID ${validatedRequest.bookingId}.`);
        } catch (error) {
            console.error(`SaveBookingWhenBookingOpenedController: Error executing use case for Booking ID ${validatedRequest.bookingId}:`, error);
            throw error; 
        }
    }

    private validateRequest(request: BookingOpenedMessage): SaveOpenedBookingInput {
        // normalise both versions into camelCase variables
        const bookingId = request.bookingId ?? request.BookingId?.Value;
        const movieId   = request.movieId   ?? request.MovieEventId?.Value;
        const room      = request.room      ?? request.roomId ?? request.RoomName;
        const time      = request.time      ?? request.CreatedAt;
        const standard  = request.standardVisitors ?? request.StandardVisitors ?? 0;
        const discount  = request.discountedVisitors ?? request.DiscountVisitors ?? 0;
        const seatNumsRaw  = request.seatNumbers ?? [];
        const seatNums = seatNumsRaw.map((s) => s.toString());

        Guard.check(bookingId, 'BookingOpenedMessage.bookingId').againstEmpty();
        Guard.check(movieId, 'BookingOpenedMessage.movieId').againstEmpty();
        Guard.check(room, 'BookingOpenedMessage.room').againstEmpty();
        Guard.check(time, 'BookingOpenedMessage.time').againstEmpty();
        try {
            if (isNaN(new Date(time as string).getTime())) {
                throw new Error('Invalid date');
            }
        } catch (_) {
            throw new IllegalArgumentException('Booking time must be a valid ISO date-time string (property: BookingOpenedMessage.time).');
        }
        Guard.check(standard, 'BookingOpenedMessage.standardVisitors').againstNegative();
        Guard.check(discount, 'BookingOpenedMessage.discountedVisitors').againstNegative();
        const totalVisitors = standard + discount;
        if (totalVisitors === 0) {
            throw new IllegalArgumentException('Total number of visitors (standard + discounted) cannot be zero for BookingOpenedMessage.');
        }
        console.log('SaveBookingWhenBookingOpenedController: All validations passed for request.');
        return {
            bookingId: bookingId!,
            movieId: movieId!,
            room: room!,
            time: time!,
            standardVisitors: standard,
            discountedVisitors: discount,
            seatNumbers: seatNums,
        };
    }
}