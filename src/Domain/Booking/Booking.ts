import { Entity, UUIDEntityId } from '@domaincrafters/domain';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';
import { MovieId } from 'Howestprime.Ticketing/Domain/Movie/mod.ts';
import { Seat } from 'Howestprime.Ticketing/Domain/Order/Seat.ts';

export class BookingId extends UUIDEntityId {
    private constructor(id?: string) {
        super(id);
    }

    static create(id?: string): BookingId {
        return new BookingId(id);
    }
}

export class Booking extends Entity {
    private _movieId: MovieId;
    private _room: string;
    private _startTime: Date;
    private _standardVisitors: number;
    private _discountedVisitors: number;
    private _seats: Seat[];

    constructor(
        id: BookingId,
        movieId: MovieId,
        room: string,
        startTime: Date,
        standardVisitors: number,
        discountedVisitors: number,
        seats: Seat[],
    ) {
        super(id);
        this._movieId = movieId;
        this._room = room;
        this._startTime = startTime;
        this._standardVisitors = standardVisitors;
        this._discountedVisitors = discountedVisitors;
        this._seats = seats;
        this.validateState();
    }

    static create(
        id: BookingId,
        movieId: MovieId,
        room: string,
        startTime: Date,
        standardVisitors: number,
        discountedVisitors: number,
        seats: Seat[],
    ): Booking {
        return new Booking(id, movieId, room, startTime, standardVisitors, discountedVisitors, seats);
    }

    override get id(): BookingId {
        return this._id as BookingId;
    }

    get movieId(): MovieId {
        return this._movieId;
    }

    get room(): string {
        return this._room;
    }

    get startTime(): Date {
        return this._startTime;
    }

    get standardVisitors(): number {
        return this._standardVisitors;
    }

    get discountedVisitors(): number {
        return this._discountedVisitors;
    }

    get seats(): ReadonlyArray<Seat> {
        return this._seats;
    }

    public validateState(): void {
        Guard.check(this.id.value, 'Booking.id').againstEmpty();
        Guard.check(this._movieId.value, 'Booking.movieId').againstEmpty();
        Guard.check(this._room, 'Booking.room').againstEmpty();
        Guard.check(this._standardVisitors, 'Booking.standardVisitors').againstNegative();
        Guard.check(this._discountedVisitors, 'Booking.discountedVisitors').againstNegative();

        const totalVisitors = this._standardVisitors + this._discountedVisitors;

        if (totalVisitors > 0) {
            Guard.check(this._seats, 'Booking.seats').againstEmpty("Booking must have seats if there are visitors (property: Booking.seats).");
            if (this._seats.length !== totalVisitors) {
                throw new IllegalArgumentException(`Number of seats (${this._seats.length}) must match total number of visitors (${totalVisitors}).`);
            }
        } else { 
            if (this._seats.length > 0) {
                throw new IllegalArgumentException('Cannot have seats if there are no visitors.');
            }

            throw new IllegalArgumentException('Total number of visitors (standard + discounted) cannot be zero for a booking.');
        }
    }
}