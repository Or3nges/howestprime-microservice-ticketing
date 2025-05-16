import { assertEquals, assertThrows } from '@std/assert';
import { Seat } from 'Howestprime.Ticketing/Domain/Booking/Seat.ts';
import { IllegalArgumentException } from '@domaincrafters/std';

Deno.test('Domain: Seat Object', async (t) => { 
    await t.step('should create a seat with valid properties', () => {
        const room = 'Room A';
        const number = 'A10'; 
        const seat = Seat.create(room, number);
        assertEquals(seat.room, room);
        assertEquals(seat.number, number);
    });

    await t.step('should throw for empty room', () => {
        assertThrows(
            () => Seat.create('', 'B5'),
            IllegalArgumentException,
            'Seat.room cannot be empty.',
        );
    });

    await t.step('should throw for empty seat number string', () => {
        assertThrows(
            () => Seat.create('Room B', ''),
            IllegalArgumentException,
            'Seat.number cannot be empty.',
        );
    });
});