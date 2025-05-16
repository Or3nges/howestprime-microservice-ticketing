import { assertEquals, assertExists, assertInstanceOf, assert } from '@std/assert';
import { SaveOpenedBooking, SaveOpenedBookingInput } from 'Howestprime.Ticketing/Application/Ticketing/Booking/mod.ts';
import { Booking, BookingId, MovieId, Seat } from 'Howestprime.Ticketing/Domain/mod.ts';
import { MockUnitOfWork } from 'Howestprime.Ticketing/tests/Unit/Shared/mod.ts';
import { MockBookingRepository } from './MockBookingRepository.ts';
import { UUID } from '@domaincrafters/std';

Deno.test('Application: SaveOpenedBooking Use Case', async (t) => {
    let mockBookingRepository: MockBookingRepository;
    let mockUnitOfWork: MockUnitOfWork;
    let saveOpenedBookingUseCase: SaveOpenedBooking;

    const setup = () => {
        mockBookingRepository = new MockBookingRepository();
        mockUnitOfWork = new MockUnitOfWork();
        saveOpenedBookingUseCase = new SaveOpenedBooking(mockBookingRepository, mockUnitOfWork);
    };

    const createValidInput = (id?: string): SaveOpenedBookingInput => ({
        bookingId: id || UUID.create().toString(),
        movieId: UUID.create().toString(),
        room: 'Screen X',
        time: new Date(Date.now() + 7200 * 1000).toISOString(),
        standardVisitors: 1,
        discountedVisitors: 1,
        seatNumbers: ['S101', 'S102'],
    });

    await t.step('should create a new booking if it does not exist', async () => {
        setup();
        const input = createValidInput();

        let uowDoCalled = false;
        const originalDo = mockUnitOfWork.do;
        mockUnitOfWork.do = async <Output>(action: () => Promise<Output>): Promise<Output> => {
            uowDoCalled = true;
            return originalDo.call(mockUnitOfWork, action) as Promise<Output>;
        };

        await saveOpenedBookingUseCase.execute(input);

        assert(uowDoCalled, "UnitOfWork.do should have been called");
        assertExists(mockBookingRepository.byId_wasCalled_withId);
        assertEquals(mockBookingRepository.byId_wasCalled_withId!.value, input.bookingId);

        assertExists(mockBookingRepository.save_wasCalled_withBooking);
        const savedBooking = mockBookingRepository.save_wasCalled_withBooking!;
        assertInstanceOf(savedBooking, Booking);
        assertEquals(savedBooking.id.value, input.bookingId);
        assertEquals(savedBooking.movieId.value, input.movieId);
        assertEquals(savedBooking.room, input.room);
        assertEquals(savedBooking.standardVisitors, input.standardVisitors);
        assertEquals(savedBooking.discountedVisitors, input.discountedVisitors);
        assertEquals(savedBooking.seats.length, input.seatNumbers.length);

        if (savedBooking.seats.length > 0 && input.seatNumbers.length > 0) {
            assertEquals(savedBooking.seats[0]!.number, input.seatNumbers[0]!); 
        }
        if (savedBooking.seats.length > 1 && input.seatNumbers.length > 1) {
            assertEquals(savedBooking.seats[1]!.number, input.seatNumbers[1]!); 
        }
        if (savedBooking.seats.length > 0) {
            assertEquals(savedBooking.seats[0]!.room, input.room);
        }

        const bookingFromRepo = await mockBookingRepository.byId(BookingId.create(input.bookingId));
        assert(bookingFromRepo.isPresent);
        assertEquals(bookingFromRepo.value.room, input.room);
    });

    await t.step('should overwrite an existing booking if ID is the same (idempotency)', async () => {
        setup();
        const existingBookingId = BookingId.create(UUID.create().toString());
        const oldMovieId = MovieId.create(UUID.create().toString());
        const existingBooking = new Booking(
            existingBookingId,
            oldMovieId,
            'Old Room',
            new Date(Date.now() + 3600000),
            1, 0,
            [Seat.create('Old Room', 'S1')] 
        );
        mockBookingRepository.add(existingBooking);

        const input = createValidInput(existingBookingId.value);
        input.room = "New Room Cinema";

        await saveOpenedBookingUseCase.execute(input);

        assertExists(mockBookingRepository.save_wasCalled_withBooking);
        const savedBooking = mockBookingRepository.save_wasCalled_withBooking!;
        assertEquals(savedBooking.id.value, existingBookingId.value);
        assertEquals(savedBooking.room, "New Room Cinema");
        assertEquals(savedBooking.movieId.value, input.movieId);
    });
});