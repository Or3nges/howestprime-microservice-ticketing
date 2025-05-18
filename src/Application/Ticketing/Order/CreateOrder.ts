import { UseCase } from '@domaincrafters/application';
import {
    BookingRepository,
    OrderRepository,
    UnitOfWork,
    CustomerData,
    MovieRepository, 
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { BookingId, CreateTicketsFromBooking, Order, Customer, Ticket } from 'Howestprime.Ticketing/Domain/mod.ts';
import { NotFoundException } from '@domaincrafters/std';

export interface CreateOrderInput {
    bookingId: string;
    customer: CustomerData;
}

export interface CreateOrderOutput {
    orderId: string;
}

export class CreateOrder implements UseCase<CreateOrderInput, CreateOrderOutput> {
    private readonly _bookingRepository: BookingRepository;
    private readonly _orderRepository: OrderRepository;
    private readonly _createTicketsService: CreateTicketsFromBooking; 
    private readonly _unitOfWork: UnitOfWork;

    constructor(
        bookingRepository: BookingRepository,
        orderRepository: OrderRepository,
        movieRepository: MovieRepository,
        unitOfWork: UnitOfWork,
    ) {
        this._bookingRepository = bookingRepository;
        this._orderRepository = orderRepository;
        this._createTicketsService = new CreateTicketsFromBooking(movieRepository);
        this._unitOfWork = unitOfWork;
    }

    async execute(input: CreateOrderInput): Promise<CreateOrderOutput> {


        return await this._unitOfWork.do(async () => {
            const bookingId = BookingId.create(input.bookingId);
            const bookingOptional = await this._bookingRepository.byId(bookingId);

            if (!bookingOptional.isPresent) {
                throw new NotFoundException(`Booking with ID ${input.bookingId} not found.`);
            }
            const booking = bookingOptional.value;

            const customer = Customer.create(
                input.customer.salutation,
                input.customer.firstname,
                input.customer.lastname,
                input.customer.email,
            );

            const tickets: Ticket[] = await this._createTicketsService.execute(booking);
            if (tickets.length === 0) {
                throw new Error('No tickets could be generated for the booking. Booking might be empty or invalid.');
            }

            const order = Order.create(
                booking.id,
                customer,
                tickets,
            );

            await this._orderRepository.save(order);

            return { orderId: order.id.value };
        });
    }
}