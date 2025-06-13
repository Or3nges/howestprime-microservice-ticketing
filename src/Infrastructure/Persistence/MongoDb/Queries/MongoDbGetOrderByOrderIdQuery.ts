import {
    GetOrderByIdQuery,
    OrderByOrderIdQueryData,
    TicketData,
    MovieData,
    SeatData,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { MongoDbClient } from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
import { Optional } from '@domaincrafters/std';
import { Document as MongoDbNativeDocument, Filter } from '@mongodb';


interface RawOrderFromDB extends MongoDbNativeDocument {
    _id: string;
    bookingId: string;
    customer: { salutation: string; firstname: string; lastname: string; email: string; };
    items: Array<{
        id: string; price: number;
        movieDetails: { id: string; title: string; duration: number; genres: string[]; poster: string; };
        seat: { room: string; number: string; };
        date: Date;
    }>;
    price: number;
    status: string;
    paymentStatus: string;
    agreeToTerms: boolean;
}

export class MongoDbGetOrderByOrderIdQuery implements GetOrderByIdQuery {
    private readonly _ordersCollectionName = 'orders';
    private readonly _dbClient: MongoDbClient;

    constructor(dbClient: MongoDbClient) {
        this._dbClient = dbClient;
    }

    private parseSeatRowForApi(seatIdentifier: string): number {
        const match = seatIdentifier.match(/\d+$/);
        if (match && match[0]) {
            const parsed = parseInt(match[0]);
            if (!isNaN(parsed)) return parsed;
        }
        console.warn(`[MongoDbGetOrderByOrderIdQuery] Could not parse seat number from seat identifier: '${seatIdentifier}'. Defaulting to 0.`);
        return 0;
    }

    async fetch(orderId: string): Promise<Optional<OrderByOrderIdQueryData>> {
        const filter = { _id: orderId } as unknown as Filter<MongoDbNativeDocument>;

        console.log(`[MongoDbGetOrderByOrderIdQuery] Fetching order with filter: ${JSON.stringify(filter)}`);

        const orderDocumentOptional = await this._dbClient.findDocument(
            filter,
            this._ordersCollectionName,
        );

        if (!orderDocumentOptional.isPresent) {
            return Optional.empty<OrderByOrderIdQueryData>();
        }
        const doc = orderDocumentOptional.value as RawOrderFromDB;

        const orderData: OrderByOrderIdQueryData = {
            id: doc._id,
            customer: { 
                salutation: doc.customer.salutation,
                firstname: doc.customer.firstname,
                lastname: doc.customer.lastname,
                email: doc.customer.email,
            },
            items: doc.items.map((dbItem): TicketData => {
                const apiSeat: SeatData = {
                    room: dbItem.seat.room,
                    number: this.parseSeatRowForApi(dbItem.seat.number),
                };

                const apiMovie: MovieData = {
                    id: dbItem.movieDetails.id,
                    image: dbItem.movieDetails.poster,
                    title: dbItem.movieDetails.title,
                    duration: dbItem.movieDetails.duration,
                    genres: [...dbItem.movieDetails.genres],
                };
                
                const apiTicket: TicketData = {
                    id: dbItem.id,
                    price: dbItem.price,
                    movie: apiMovie,
                    seat: apiSeat,
                    date: dbItem.date.toISOString(),
                };
                return apiTicket;
            }),
            price: doc.price,
        };

        return Optional.of<OrderByOrderIdQueryData>(orderData);
    }
}