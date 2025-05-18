import { assertEquals, assertExists, assertInstanceOf, assert } from '@std/assert';
import { CreateOrder, CreateOrderInput, CreateOrderOutput } from 'Howestprime.Ticketing/Application/Ticketing/Order/mod.ts';
import { CustomerData } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { Booking, BookingId, Movie, MovieId, Order, OrderId, Seat } from 'Howestprime.Ticketing/Domain/mod.ts';
import { assertIdIsValid, MockUnitOfWork } from 'Howestprime.Ticketing/tests/Unit/Shared/mod.ts';
import { MockBookingRepository } from 'Howestprime.Ticketing/tests/Unit/Application/Ticketing/Booking/MockBookingRepository.ts';
import { MockOrderRepository } from './MockOrderRepository.ts'; 
import { MockMovieRepository } from 'Howestprime.Ticketing/tests/Unit/Application/Ticketing/SaveMovie.test.ts';
import { TICKET_PRICES } from 'Howestprime.Ticketing/Domain/Ticketing/CreateTicketsFromBooking.ts';
import { UUID } from '@domaincrafters/std';

Deno.test('Application: CreateOrder Use Case', async (t) => {
    let mockBookingRepository: MockBookingRepository;
    let mockOrderRepository: MockOrderRepository;
    let mockMovieRepository: MockMovieRepository;
    let mockUnitOfWork: MockUnitOfWork;
    let createOrderUseCase: CreateOrder;

    const bookingId = BookingId.create(UUID.create().toString());
    const movieId = MovieId.create(UUID.create().toString());
    const room = "Main Hall";
    const seat1 = Seat.create(room, "R1S1");
    const seat2 = Seat.create(room, "R1S2");

    const sampleBooking = new Booking(
        bookingId,
        movieId,
        room,
        new Date(Date.now() + 3600000), 
        1, 1,
        [seat1, seat2]
    );
    const sampleMovie = new Movie(movieId, "Sample Movie", 120, ["Action"], "http://example.com/movie.jpg");


    const setup = () => {
        mockBookingRepository = new MockBookingRepository();
        mockOrderRepository = new MockOrderRepository();
        mockMovieRepository = new MockMovieRepository(); 
        mockUnitOfWork = new MockUnitOfWork();

        mockBookingRepository.add(sampleBooking);
        mockMovieRepository.add(sampleMovie);

        createOrderUseCase = new CreateOrder(
            mockBookingRepository,
            mockOrderRepository,
            mockMovieRepository, 
            mockUnitOfWork
        );
    };

    const validCustomerData: CustomerData = {
        salutation: "Dr.",
        firstname: "Ada",
        lastname: "Lovelace",
        email: "ada@example.com"
    };

    await t.step('should create an order successfully with valid input', async () => {
        setup();
        const input: CreateOrderInput = {
            bookingId: sampleBooking.id.value,
            customer: validCustomerData,
        };

        let uowDoCalled = false;
        const originalDo = mockUnitOfWork.do;
        mockUnitOfWork.do = async <Output>(action: () => Promise<Output>): Promise<Output> => {
            uowDoCalled = true;
            return originalDo.call(mockUnitOfWork, action) as Promise<Output>;
        };

        const output: CreateOrderOutput = await createOrderUseCase.execute(input);

        assert(uowDoCalled, "UnitOfWork.do should have been called");
        assertExists(output.orderId);
        assertIdIsValid(OrderId.create(output.orderId)); 

        assertExists(mockOrderRepository.save_wasCalled_withOrder);
        const savedOrder = mockOrderRepository.save_wasCalled_withOrder!;
        assertInstanceOf(savedOrder, Order);
        assertEquals(savedOrder.bookingId.value, sampleBooking.id.value);
        assertEquals(savedOrder.customer.email, validCustomerData.email);
        assertEquals(savedOrder.items.length, 2);
        assertEquals(savedOrder.price, TICKET_PRICES.standard + TICKET_PRICES.discounted);
        assertEquals(savedOrder.agreeToTerms, true); 
    });
});
