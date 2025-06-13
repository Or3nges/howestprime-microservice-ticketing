import {
    Order,
    OrderId,
    OrderStatus,
    PaymentStatus,
    Customer,
    Ticket,
    TicketId,
    TicketMovieDetails,
    Seat,
} from 'Howestprime.Ticketing/Domain/Order/mod.ts';
import { BookingId } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';
import { MovieId } from 'Howestprime.Ticketing/Domain/Movie/mod.ts';
import { Document } from '@mongodb';
import {
    DocumentMapper,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

interface CustomerDocument {
    salutation: string;
    firstname: string;
    lastname: string;
    email: string;
}
interface SeatDocument {
    room: string;
    number: string;
}
interface TicketMovieDocument {
    id: string; 
    title: string;
    duration: number;
    genres: string[];
    poster: string;
}
interface TicketDocument {
    id: string;
    price: number;
    movieDetails: TicketMovieDocument;
    seat: SeatDocument;
    date: Date; 
}

export class OrderDocumentMapper implements DocumentMapper<Order> {
    toDocument(order: Order): Document {

        return {
            _id: order.id.value, 
            bookingId: order.bookingId.value,
            customer: {
                salutation: order.customer.salutation,
                firstname: order.customer.firstname,
                lastname: order.customer.lastname,
                email: order.customer.email,
            },
            items: order.items.map(ticket => ({
                id: ticket.id.value,
                price: ticket.price,
                movieDetails: {
                    id: ticket.movieDetails.id.value,
                    title: ticket.movieDetails.title,
                    duration: ticket.movieDetails.duration,
                    genres: [...ticket.movieDetails.genres],
                    poster: ticket.movieDetails.poster,
                },
                seat: {
                    room: ticket.seat.room,
                    number: ticket.seat.number,
                },
                date: ticket.date, 
            })),
            price: order.price,
            status: order.status.valueOf(),
            paymentStatus: order.paymentStatus.valueOf(),
            agreeToTerms: order.agreeToTerms,
        };
    }

    reconstitute(document: Document): Order {
        const customer = Customer.create(
            (document.customer as CustomerDocument).salutation,
            (document.customer as CustomerDocument).firstname,
            (document.customer as CustomerDocument).lastname,
            (document.customer as CustomerDocument).email,
        );

        const items = (document.items as TicketDocument[]).map(ticketDoc => {
            const movieDetails: TicketMovieDetails = {
                id: MovieId.create(ticketDoc.movieDetails.id),
                title: ticketDoc.movieDetails.title,
                duration: ticketDoc.movieDetails.duration,
                genres: ticketDoc.movieDetails.genres,
                poster: ticketDoc.movieDetails.poster,
            };
            const seat = Seat.create(ticketDoc.seat.room, ticketDoc.seat.number);
            return new Ticket( 
                TicketId.create(ticketDoc.id),
                ticketDoc.price,
                movieDetails,
                seat,
                new Date(ticketDoc.date),
            );
        });

        return new Order(
            OrderId.create(document._id as string), 
            BookingId.create(document.bookingId as string),
            customer,
            items,
            document.price as number,
            document.agreeToTerms as boolean,
            document.status as OrderStatus,
            document.paymentStatus as PaymentStatus,
        );
    }
}