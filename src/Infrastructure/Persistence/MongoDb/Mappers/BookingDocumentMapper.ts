import { Booking, BookingId, MovieId, Seat } from 'Howestprime.Ticketing/Domain/mod.ts';
import { Document } from '@mongodb';
import {
    DocumentMapper,
    mapEntityToDocument,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

interface SeatDocument {
    room: string;
    number: string;
}

export class BookingDocumentMapper implements DocumentMapper<Booking> {
    toDocument(booking: Booking): Document {
        const doc = mapEntityToDocument(booking);


        doc.startTime = booking.startTime;



        doc.seats = booking.seats.map(seat => ({ room: seat.room, number: seat.number }));
        doc.movieId = booking.movieId.value;
        return doc;
    }

    reconstitute(document: Document): Booking {
        const seats = (document.seats as SeatDocument[]).map(
            (seatDoc: SeatDocument) => Seat.create(seatDoc.room, seatDoc.number),
        );


        const startTimeValue = document.startTime;
        let startTime: Date;
        if (startTimeValue instanceof Date) {
            startTime = startTimeValue;
        } else if (typeof startTimeValue === 'string') {
            startTime = new Date(startTimeValue);
        } else {
            console.error("Unexpected type for startTime in document:", startTimeValue);
            throw new Error("Invalid startTime format in database document for booking " + document.id);
        }

        const booking = new Booking(
            BookingId.create(document.id as string),
            MovieId.create(document.movieId as string),
            document.room as string,
            startTime,
            document.standardVisitors as number,
            document.discountedVisitors as number,
            seats,
        );
        return booking;
    }
}