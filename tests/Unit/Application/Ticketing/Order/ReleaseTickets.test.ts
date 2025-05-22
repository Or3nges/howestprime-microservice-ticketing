import { assertEquals } from '@std/assert';
import { ReleaseTickets } from 'Howestprime.Ticketing/Application/Ticketing/Order/ReleaseTickets.ts';
import { MockOrderRepository } from './MockOrderRepository.ts';
import { Order, OrderId, OrderStatus, PaymentStatus, Customer, Ticket } from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { BookingId, Seat } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { Optional } from '@domaincrafters/std';
import { Movie } from 'Howestprime.Ticketing/Domain/Movie/Movie.ts';
import { MovieId } from 'Howestprime.Ticketing/Domain/Movie/Movie.ts';


class MockEventPublisher {
    publishedEvents: any[] = [];
    async publish(event: any) {
        this.publishedEvents.push(event);
    }
    async publishAll(events: any[]) {
        this.publishedEvents.push(...events);
    }
}


class MockUnitOfWork {
    async do(fn: () => Promise<any>) {
        return await fn();
    }
}


class MockMovieRepository {
    movie: Movie | undefined;
    async byId(_id: MovieId) {
        return Optional.ofNullable<Movie>(this.movie);
    }
    async save(_entity: Movie) {}
    async remove(_entity: Movie) {}
}

Deno.test('ReleaseTickets use case: releases tickets and publishes event', async () => {
    // Arrange
    const orderRepository = new MockOrderRepository();
    const movieRepository = new MockMovieRepository();
    const eventPublisher = new MockEventPublisher();
    const unitOfWork = new MockUnitOfWork();
    const useCase = new ReleaseTickets(orderRepository, movieRepository, eventPublisher, unitOfWork);

    const orderId = OrderId.create();
    const bookingId = BookingId.create();
    const customer = Customer.create('Mr.', 'John', 'Doe', 'john.doe@example.com');
    const seat = Seat.create('Room1', 'A1');

    const validMovieUuid = crypto.randomUUID();
    const movieId = MovieId.create(validMovieUuid);
    const ticket = Ticket.create(10, { id: movieId, title: 'Movie', duration: 120, genres: ['Action'], poster: 'poster.jpg' }, seat, new Date());

    const order = new Order(orderId, bookingId, customer, [ticket], 10, true, OrderStatus.Confirmed, PaymentStatus.Successful);
    orderRepository.add(order);

    const movie = new Movie(movieId, 'Movie', 120, ['Action'], 'https://commons.wikimedia.org/wiki/File:Kanye_West_Lollapalooza_Chile_2011_2.jpg');
    movieRepository.movie = movie;

    // Act
    await useCase.execute({ orderId: orderId.value });

    // Assert

    const published = eventPublisher.publishedEvents[0];

    assertEquals(published.payload.orderId, orderId.value);
    assertEquals(published.payload.customer.firstname, 'John');
    assertEquals(published.payload.tickets.length, 1);
    assertEquals(published.payload.tickets[0].movie.title, 'Movie');
});
