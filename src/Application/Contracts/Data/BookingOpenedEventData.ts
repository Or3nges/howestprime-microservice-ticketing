export interface BookingOpenedEventData {
    bookingId: string;
    movieId: string;
    room: string;
    time: string; 
    standardVisitors: number;
    discountedVisitors: number;
    seatNumbers: string[]; 

}