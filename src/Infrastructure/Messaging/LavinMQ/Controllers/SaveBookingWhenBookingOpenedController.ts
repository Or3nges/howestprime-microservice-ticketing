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
    seatNumbers: string[];
}

export class SaveBookingWhenBookingOpenedController implements AmqpController<BookingOpenedMessage> {
    private readonly saveOpenedBookingUseCase: UseCase<SaveOpenedBookingInput, void>;

    constructor(saveOpenedBookingUseCase: UseCase<SaveOpenedBookingInput, void>) {
        this.saveOpenedBookingUseCase = saveOpenedBookingUseCase;
    }

    async handle(request: BookingOpenedMessage): Promise<void> {
        console.log('SaveBookingWhenBookingOpenedController.handle INVOKED with request:', JSON.stringify(request, null, 2));
        this.validateRequest(request); 
        console.log('SaveBookingWhenBookingOpenedController: Request validated.');
        try {
            await this.saveOpenedBookingUseCase.execute(request); 
            console.log(`SaveBookingWhenBookingOpenedController: Use case executed successfully for Booking ID ${request.bookingId}.`);
        } catch (error) {
            console.error(`SaveBookingWhenBookingOpenedController: Error executing use case for Booking ID ${request.bookingId}:`, error);
            throw error; 
        }
    }

    private validateRequest(request: BookingOpenedMessage): void {
        Guard.check(request.bookingId, 'BookingOpenedMessage.bookingId').againstEmpty();
        Guard.check(request.movieId, 'BookingOpenedMessage.movieId').againstEmpty();
        Guard.check(request.room, 'BookingOpenedMessage.room').againstEmpty();
        Guard.check(request.time, 'BookingOpenedMessage.time').againstEmpty();
        try {
            if(isNaN(new Date(request.time).getTime())) { 
                throw new Error('Invalid date format for time.');
            }
        } catch (_) {
            throw new IllegalArgumentException('Booking time must be a valid ISO date-time string (property: BookingOpenedMessage.time).');
        }
        Guard.check(request.standardVisitors, 'BookingOpenedMessage.standardVisitors').againstNegative();
        Guard.check(request.discountedVisitors, 'BookingOpenedMessage.discountedVisitors').againstNegative();

        Guard.check(request.seatNumbers, 'BookingOpenedMessage.seatNumbers').againstEmpty('Seat numbers list cannot be empty (property: BookingOpenedMessage.seatNumbers).');
        request.seatNumbers.forEach((seat, index) => Guard.check(seat, `BookingOpenedMessage.seatNumbers[${index}]`).againstEmpty());

        const totalVisitors = request.standardVisitors + request.discountedVisitors;
         if (totalVisitors === 0) { 
            throw new IllegalArgumentException('Total number of visitors (standard + discounted) cannot be zero for BookingOpenedMessage.');
        }
        if (request.seatNumbers.length !== totalVisitors) {
            throw new IllegalArgumentException(`Number of seats (${request.seatNumbers.length}) in BookingOpenedMessage must match total number of visitors (${totalVisitors}).`);
        }
        console.log('SaveBookingWhenBookingOpenedController: All validations passed for request.');
    }
}