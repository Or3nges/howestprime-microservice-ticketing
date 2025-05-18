import { Entity, UUIDEntityId } from '@domaincrafters/domain';
import { Guard } from '@domaincrafters/std';
import { MovieId } from 'Howestprime.Ticketing/Domain/Movie/mod.ts'; 
import { Seat } from 'Howestprime.Ticketing/Domain/Booking/mod.ts';

export class TicketId extends UUIDEntityId {
    private constructor(id?: string) {
        super(id);
    }

    static create(id?: string): TicketId {
        return new TicketId(id);
    }
}

export interface TicketMovieDetails {
    id: MovieId;
    title: string;
    duration: number; 
    genres: string[];
    poster: string;
}

export class Ticket extends Entity {
    private _price: number;
    private _movieDetails: TicketMovieDetails; 
    private _seat: Seat;
    private _date: Date;

    constructor(
        id: TicketId,
        price: number,
        movieDetails: TicketMovieDetails,
        seat: Seat,
        date: Date,
    ) {
        super(id);
        this._price = price;
        this._movieDetails = movieDetails;
        this._seat = seat;
        this._date = date;
        this.validateState();
    }

    static create(
        price: number,
        movieDetails: TicketMovieDetails,
        seat: Seat,
        date: Date,
        id?: TicketId,
    ): Ticket {
        return new Ticket(id || TicketId.create(), price, movieDetails, seat, date);
    }

    override get id(): TicketId {
        return this._id as TicketId;
    }

    get price(): number {
        return this._price;
    }

    get movieDetails(): Readonly<TicketMovieDetails> {
        return this._movieDetails;
    }

    get seat(): Readonly<Seat> {
        return this._seat;
    }

    get date(): Date {
        return this._date;
    }

    public validateState(): void {
        Guard.check(this.id.value, 'Ticket.id').againstEmpty();
        Guard.check(this._price, 'Ticket.price').againstNegative();
        Guard.check(this._movieDetails, 'Ticket.movieDetails').againstNullOrUndefined();
        Guard.check(this._movieDetails.id.value, 'Ticket.movieDetails.id').againstEmpty();
        Guard.check(this._movieDetails.title, 'Ticket.movieDetails.title').againstEmpty();
        Guard.check(this._seat, 'Ticket.seat').againstNullOrUndefined();
        Guard.check(this._date, 'Ticket.date').againstNullOrUndefined();
    }
}