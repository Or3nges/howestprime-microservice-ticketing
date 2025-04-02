const PRICES = {
    standardVisitors: 12,
    discountedVisitors: 9,
};

export class CreateTicketsFromBooking {
    private constructor() {}

    public static create() {
        return new CreateTicketsFromBooking();
    }

    /*
    // Implements this code
    execute(booking: Booking): Ticket[] {
    }
    */

    // remove this example code, don't use this as a reference
    public removeThisMethod() {
        if (PRICES.standardVisitors > 0) {
            return;
        }

        return PRICES.discountedVisitors;
    }
}
