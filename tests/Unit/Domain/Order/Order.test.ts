import { assertEquals, assertThrows } from '@std/assert';
import { Order, OrderId, Customer, Ticket, OrderStatus, PaymentStatus, TicketMovieDetails } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { BookingId, Seat } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { MovieId } from 'Howestprime.Ticketing/Domain/Movie/mod.ts';
import { IllegalArgumentException, UUID } from '@domaincrafters/std';
import { assertIdIsValid } from "Howestprime.Ticketing/tests/Unit/Shared/mod.ts";

Deno.test('Domain: Order Entity', async (t) => {
    const validOrderId = OrderId.create(UUID.create().toString());
    const validBookingId = BookingId.create(UUID.create().toString());
    const validCustomer = Customer.create("Mr.", "John", "Doe", "john.doe@example.com");
    const validMovieId = MovieId.create(UUID.create().toString());
    const movieDetails: TicketMovieDetails = { id: validMovieId, title: "Test Movie", duration: 120, genres: ["Test"], poster: "http://example.com/poster.jpg" };
    const seat1 = Seat.create("Room1", "A1");
    const ticket1 = Ticket.create(10, movieDetails, seat1, new Date());
    const validItems = [ticket1];
    const defaultAgreeToTerms = false; 

    await t.step('constructor should create an order with default agreeToTerms and status', () => {
        const order = new Order(validOrderId, validBookingId, validCustomer, validItems, 10, defaultAgreeToTerms);
        assertEquals(order.id, validOrderId);
        assertEquals(order.bookingId, validBookingId);
        assertEquals(order.customer, validCustomer);
        assertEquals(order.items.length, 1);
        assertEquals(order.price, 10);
        assertEquals(order.agreeToTerms, defaultAgreeToTerms);
        assertEquals(order.status, OrderStatus.Open);
        assertEquals(order.paymentStatus, PaymentStatus.Pending);
        assertIdIsValid(order.id);
    });

    await t.step('Order.create should set default agreeToTerms if not provided by this path', () => {
        const order = Order.create(validBookingId, validCustomer, validItems, validOrderId);
        assertEquals(order.agreeToTerms, true); 
        assertEquals(order.price, 10);
    });

    await t.step('Order.create should calculate price from items', () => {
        const ticket2 = Ticket.create(15, movieDetails, Seat.create("Room1","A2"), new Date());
        const order = Order.create(validBookingId, validCustomer, [ticket1, ticket2]);
        assertEquals(order.price, 25); // 10 + 15
    });

    await t.step('validateState should throw if calculated price does not match stored price', () => {
        assertThrows(
            () => new Order(validOrderId, validBookingId, validCustomer, validItems, 99, false), 
            IllegalArgumentException,
            "Order price (99) does not match sum of item prices (10)."
        );
    });

    await t.step('validateState should throw if items array is empty', () => {
        assertThrows(
            () => new Order(validOrderId, validBookingId, validCustomer, [], 0, false),
            IllegalArgumentException,
            "Order must contain at least one ticket."
        );
    });

});