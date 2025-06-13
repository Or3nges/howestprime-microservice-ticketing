import { Booking, BookingId, BookingRepository } from 'Howestprime.Ticketing/Domain/mod.ts';
import { Optional } from '@domaincrafters/std';

export class MockBookingRepository implements BookingRepository {
    public bookings: Map<string, Booking> = new Map();
    public save_wasCalled_withBooking: Booking | undefined;
    public byId_wasCalled_withId: BookingId | undefined;

    byId(id: BookingId): Promise<Optional<Booking>> {
        this.byId_wasCalled_withId = id;
        const booking = this.bookings.get(id.value);
        return Promise.resolve(Optional.ofNullable<Booking>(booking));
    }

    save(entity: Booking): Promise<void> {
        this.save_wasCalled_withBooking = entity;
        this.bookings.set(entity.id.value, entity);
        return Promise.resolve();
    }

    remove(_entity: Booking): Promise<void> {
        this.bookings.delete(_entity.id.value);
        return Promise.resolve();
    }

    reset(): void {
        this.bookings.clear();
        this.save_wasCalled_withBooking = undefined;
        this.byId_wasCalled_withId = undefined;
    }

    add(booking: Booking): void {
        this.bookings.set(booking.id.value, booking);
    }
}