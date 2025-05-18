import { assertEquals, assertExists } from '@std/assert';
import { CreateTicketsFromBooking, TICKET_PRICES } from 'Howestprime.Ticketing/Domain/Ticketing/CreateTicketsFromBooking.ts';
import { Booking, BookingId, Seat } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { Movie, MovieId } from 'Howestprime.Ticketing/Domain/Movie/mod.ts';
import { MockMovieRepository } from 'Howestprime.Ticketing/tests/Unit/Application/Ticketing/SaveMovie.test.ts'; 
import { UUID } from '@domaincrafters/std';

Deno.test('Domain Service: CreateTicketsFromBooking', async (t) => {
    let mockMovieRepository: MockMovieRepository;
    let createTicketsService: CreateTicketsFromBooking;

    const movieId = MovieId.create(UUID.create().toString());
    const sampleMovie = new Movie(movieId, "The Ticket Factory Movie", 125, ["Animation", "Family"], "http://example.com/ticketmovie.jpg");
    const room = "Cinema Paradiso";

    const setup = () => {
        mockMovieRepository = new MockMovieRepository();
        mockMovieRepository.add(sampleMovie); 
        createTicketsService = new CreateTicketsFromBooking(mockMovieRepository);
    };

    await t.step('should create correct number of standard and discounted tickets', async () => {
        setup();
        const bookingId = BookingId.create();
        const startTime = new Date(Date.now() + 24 * 3600 * 1000);
        const seats = [
            Seat.create(room, "A1"),
            Seat.create(room, "A2"),
            Seat.create(room, "B1"),
        ];
        const booking = new Booking(bookingId, movieId, room, startTime, 2, 1, seats); 

        const tickets = await createTicketsService.execute(booking);

        assertEquals(tickets.length, 3);
        const standardTickets = tickets.filter(t => t.price === TICKET_PRICES.standard);
        const discountedTickets = tickets.filter(t => t.price === TICKET_PRICES.discounted);

        assertEquals(standardTickets.length, 2);
        assertEquals(discountedTickets.length, 1);

        tickets.forEach(ticket => {
            assertEquals(ticket.movieDetails.id.value, movieId.value);
            assertEquals(ticket.movieDetails.title, sampleMovie.title);
            assertEquals(ticket.date.toISOString(), startTime.toISOString());
            assertExists(seats.find(s => s.equals(ticket.seat as Seat)));
        });
    });

});