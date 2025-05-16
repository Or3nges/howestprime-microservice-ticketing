import { Booking } from 'Howestprime.Ticketing/Domain/Booking/Booking.ts';
import { Repository } from '@domaincrafters/domain';

export interface BookingRepository extends Repository<Booking> {
}