import { assertEquals, assertInstanceOf, assertThrows } from '@std/assert';
import { Booking, BookingId } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { Seat } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { MovieId } from 'Howestprime.Ticketing/Domain/Movie/mod.ts';
import { IllegalArgumentException, UUID } from '@domaincrafters/std';
import { assertIdIsValid } from "Howestprime.Ticketing/tests/Unit/Shared/mod.ts";

Deno.test('Domain: Booking Entity', async (t) => {
    const validBookingId = BookingId.create(UUID.create().toString());
    const validMovieId = MovieId.create(UUID.create().toString());
    const validRoom = 'Screen 1';
    const validStartTime = new Date(Date.now() + 3600 * 1000);
    const seatA1 = Seat.create(validRoom, 'A1');
    const seatA2 = Seat.create(validRoom, 'A2'); 

    const createValidBooking = (
        stdVisitors = 1,
        dscVisitors = 1,
        seats = [seatA1, seatA2]
    ) => new Booking(
        validBookingId,
        validMovieId,
        validRoom,
        validStartTime,
        stdVisitors,
        dscVisitors,
        seats
    );

    await t.step('constructor should create a booking with valid properties', () => {
        const booking = createValidBooking();
        assertIdIsValid(booking.id);
        assertEquals(booking.movieId, validMovieId);
        assertEquals(booking.room, validRoom);
        assertEquals(booking.startTime.toISOString(), validStartTime.toISOString());
        assertEquals(booking.standardVisitors, 1);
        assertEquals(booking.discountedVisitors, 1);
        assertEquals(booking.seats.length, 2);
        assertEquals(booking.seats[0], seatA1);
    });

    await t.step('create factory should create a booking', () => {
         const booking = Booking.create(
            validBookingId,
            validMovieId,
            validRoom,
            validStartTime,
            1,1,
            [seatA1, seatA2]
        );
        assertInstanceOf(booking, Booking);
        assertEquals(booking.id, validBookingId);
    });

    await t.step('should throw for empty room', () => {
        assertThrows(() => new Booking(validBookingId, validMovieId, '', validStartTime, 1, 0, [seatA1]), IllegalArgumentException, 'Booking.room cannot be empty.');
    });

    await t.step('should throw for negative standard visitors', () => {
        assertThrows(() => new Booking(validBookingId, validMovieId, validRoom, validStartTime, -1, 0, []), IllegalArgumentException, 'Booking.standardVisitors cannot be negative.');
    });

    await t.step('should throw for negative discounted visitors', () => {
        assertThrows(() => new Booking(validBookingId, validMovieId, validRoom, validStartTime, 0, -1, []), IllegalArgumentException, 'Booking.discountedVisitors cannot be negative.');
    });

    await t.step('should throw if seats array is empty when visitors > 0', () => {
        assertThrows(
            () => createValidBooking(1, 0, []), 
            IllegalArgumentException,
            "Booking must have seats if there are visitors (property: Booking.seats)."
        );
    });

    await t.step('should throw if total visitors is zero', () => {
        assertThrows(
            () => createValidBooking(0, 0, []), 
            IllegalArgumentException,
            "Total number of visitors (standard + discounted) cannot be zero for a booking."
        );
    });
    
    await t.step('should throw if number of seats does not match total visitors', () => {
        const seatsForOne = [Seat.create(validRoom, 'C10')]; 
        assertThrows(() => createValidBooking(1, 1, seatsForOne), IllegalArgumentException, "Number of seats (1) must match total number of visitors (2).");
    });
});