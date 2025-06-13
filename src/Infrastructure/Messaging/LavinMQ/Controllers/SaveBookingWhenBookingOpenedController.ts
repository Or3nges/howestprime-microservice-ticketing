import { SaveOpenedBookingInput } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { UseCase } from '@domaincrafters/application';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';
import { AmqpController } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';

export interface BookingOpenedMessage {
    bookingId: string;
    movieId: string;
    room: string;
    time: string;
    standardVisitors: number;
    discountedVisitors: number;
    seatNumbers?: string[];
    seats?: number[] | string[];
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
        Guard.check(request.bookingId, 'BookingOpenedMessage.bookingId').againstEmpty();
        Guard.check(request.movieId, 'BookingOpenedMessage.movieId').againstEmpty();
        Guard.check(request.room, 'BookingOpenedMessage.room').againstEmpty();
        Guard.check(request.time, 'BookingOpenedMessage.time').againstEmpty();
        try {
            if (isNaN(new Date(request.time).getTime())) {
                throw new Error('Invalid date format for time.');
            }
        } catch (_) {
            throw new IllegalArgumentException('Booking time must be a valid ISO date-time string (property: BookingOpenedMessage.time).');
        }
        Guard.check(request.standardVisitors, 'BookingOpenedMessage.standardVisitors').againstNegative();
        Guard.check(request.discountedVisitors, 'BookingOpenedMessage.discountedVisitors').againstNegative();

        const totalVisitors = request.standardVisitors + request.discountedVisitors;
        if (totalVisitors === 0) {
            throw new IllegalArgumentException('Total number of visitors (standard + discounted) cannot be zero for BookingOpenedMessage.');
        }

        console.log('SaveBookingWhenBookingOpenedController: All validations passed for request.');

        const seatNumsRaw = request.seatNumbers ?? request.seats ?? [];
        const seatNums = seatNumsRaw.map((s) => s.toString());

        return {
            bookingId: request.bookingId,
            movieId: request.movieId,
            room: request.room,
            time: request.time,
            standardVisitors: request.standardVisitors,
            discountedVisitors: request.discountedVisitors,
            seatNumbers: seatNums,
        };
    }
}