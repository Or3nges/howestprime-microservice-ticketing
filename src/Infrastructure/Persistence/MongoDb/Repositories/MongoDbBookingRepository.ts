import { BookingRepository } from 'Howestprime.Ticketing/Domain/Booking/BookingRepository.ts';
import { Booking } from 'Howestprime.Ticketing/Domain/Booking/Booking.ts';
import {
    DocumentMapper,
    MongoDbClient,
    MongoDbRepository,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

export class MongoDbBookingRepository extends MongoDbRepository<Booking>
    implements BookingRepository {
    constructor(
        client: MongoDbClient,
        documentMapper: DocumentMapper<Booking>,
    ) {
        super(client, 'bookings', documentMapper); 
    }
}