import { assertEquals, assertExists, assertThrows } from '@std/assert';
import { Order, OrderId, Customer, Ticket, OrderStatus, PaymentStatus, TicketMovieDetails } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { BookingId } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { Seat } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { Movie, MovieId } from 'Howestprime.Ticketing/Domain/Movie/mod.ts';
import { IllegalArgumentException, IllegalStateException, UUID } from '@domaincrafters/std';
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
        assertEquals(order.price, 25);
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
    
    Deno.test('Domain: Order Entity', async (t) => {
    const bookingId = BookingId.create(UUID.create().toString());
    const customer = Customer.create("Mr.", "John", "Doe", "john.doe@example.com");
    const movieId = MovieId.create(UUID.create().toString());
    const movieDetails: TicketMovieDetails = { id: movieId, title: "Test Movie", duration: 120, genres: ["Test"], poster: "http://example.com/poster.jpg" };
    const seat1 = Seat.create("Room1", "A1");
    const ticket1 = Ticket.create(10, movieDetails, seat1, new Date());
    const items = [ticket1];
    const sampleMovie = new Movie(movieId, "Full Movie Title", 120, ["Test", "Action"], "http://example.com/fullposter.jpg");

    const createOrderWithStatus = (
        status: OrderStatus,
        paymentStatus: PaymentStatus

    ) => new Order(
        OrderId.create(UUID.create().toString()),
        bookingId, customer, items, 10, true, status, paymentStatus
    );

    await t.step('recordSuccessfulPayment should set paymentStatus to Successful and status to Confirmed if Open', () => {
        const order = createOrderWithStatus(OrderStatus.Open, PaymentStatus.Pending);
        order.recordSuccessfulPayment();
        assertEquals(order.paymentStatus, PaymentStatus.Successful);
        assertEquals(order.status, OrderStatus.Confirmed);
    });

    await t.step('recordSuccessfulPayment should only set paymentStatus if order already Confirmed', () => {
        const order = createOrderWithStatus(OrderStatus.Confirmed, PaymentStatus.Pending);
        order.recordSuccessfulPayment();
        assertEquals(order.paymentStatus, PaymentStatus.Successful);
        assertEquals(order.status, OrderStatus.Confirmed);
    });

    await t.step('recordSuccessfulPayment should be idempotent for paymentStatus if already Successful', () => {
        const order = createOrderWithStatus(OrderStatus.Confirmed, PaymentStatus.Successful);
        order.recordSuccessfulPayment();
        assertEquals(order.paymentStatus, PaymentStatus.Successful);
        assertEquals(order.status, OrderStatus.Confirmed);
    });

    await t.step('recordSuccessfulPayment should throw if order is Cancelled', () => {
        const order = createOrderWithStatus(OrderStatus.Cancelled, PaymentStatus.Pending);
        assertThrows(
            () => order.recordSuccessfulPayment(),
            IllegalStateException,
            'Cannot record successful payment for a cancelled order.'
        );
    });

    await t.step('releaseTicketsAndClose should set status to Closed and return correct payload', () => {
        const order = createOrderWithStatus(OrderStatus.Open, PaymentStatus.Pending);
        order.recordSuccessfulPayment();
        assertEquals(order.status, OrderStatus.Confirmed);
        assertEquals(order.paymentStatus, PaymentStatus.Successful);

        const payload = order.releaseTicketsAndClose(sampleMovie);

        assertEquals(order.status, OrderStatus.Closed);
        assertExists(payload);
        assertEquals(payload.orderId, order.id.value);
        assertEquals(payload.customer.email, customer.email);
        assertEquals(payload.tickets.length, items.length);
        assertExists(payload.tickets[0], "Expected tickets array to have at least one element");
        assertEquals(payload.tickets[0].ticketId, ticket1.id.value);
        assertEquals(payload.tickets[0].movie.id, sampleMovie.id.value); 
        assertEquals(payload.tickets[0].movie.title, sampleMovie.title);
        assertEquals(payload.tickets[0].movie.poster, sampleMovie.poster);
        assertEquals(payload.tickets[0].seat.number, seat1.number);
    });

    await t.step('releaseTicketsAndClose should throw if order is not Confirmed', () => {
        const orderOpen = createOrderWithStatus(OrderStatus.Open, PaymentStatus.Successful);
        assertThrows(
            () => orderOpen.releaseTicketsAndClose(sampleMovie),
            IllegalStateException,
            `Order ${orderOpen.id.value} must be in Confirmed state` 
        );

        const orderPending = createOrderWithStatus(OrderStatus.Open, PaymentStatus.Pending);
         assertThrows(
            () => orderPending.releaseTicketsAndClose(sampleMovie),
            IllegalStateException,
            `Order ${orderPending.id.value} must be in Confirmed state`
        );
    });

    await t.step('releaseTicketsAndClose should throw if payment not Successful (even if Confirmed - defensive)', () => {
        const orderConfirmedButPaymentPending = new Order(
            OrderId.create(UUID.create().toString()),
            bookingId, customer, items, 10, true,
            OrderStatus.Confirmed, PaymentStatus.Pending 
        );
        assertThrows(
            () => orderConfirmedButPaymentPending.releaseTicketsAndClose(sampleMovie),
            IllegalStateException,
            `Order ${orderConfirmedButPaymentPending.id.value} payment is not successful`
        );
    });
});
