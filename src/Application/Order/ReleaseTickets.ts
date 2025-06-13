import { UseCase } from '@domaincrafters/application';
import {
    OrderRepository,
    MovieRepository,
    EventPublisher,
    UnitOfWork,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { OrderId, TicketsReleased, Order } from 'Howestprime.Ticketing/Domain/mod.ts'; // Import Order for type check
import { NotFoundException, IllegalStateException } from '@domaincrafters/std';

export interface ReleaseTicketsInput {
    orderId: string;
}

export class ReleaseTickets implements UseCase<ReleaseTicketsInput, void> {
    private readonly _orderRepository: OrderRepository;
    private readonly _movieRepository: MovieRepository;
    private readonly _eventPublisher: EventPublisher;
    private readonly _unitOfWork: UnitOfWork;

    constructor(
        orderRepository: OrderRepository,
        movieRepository: MovieRepository,
        eventPublisher: EventPublisher,
        unitOfWork: UnitOfWork,
    ) {
        this._orderRepository = orderRepository;
        this._movieRepository = movieRepository;
        this._eventPublisher = eventPublisher;
        this._unitOfWork = unitOfWork;
    }

    async execute(input: ReleaseTicketsInput): Promise<void> {
        await this._unitOfWork.do(async () => {
            const orderId = OrderId.create(input.orderId);
            const orderOptional = await this._orderRepository.byId(orderId);

            if (!orderOptional.isPresent) {
                throw new NotFoundException(`Order with ID ${input.orderId} not found for releasing tickets.`);
            }
            const order = orderOptional.value as Order; 

            const firstItem = order.items[0];
            if (!firstItem) {
                throw new IllegalStateException(`Order ${order.id.value} has no tickets to release.`);
            }
            const firstTicketMovieId = firstItem.movieDetails.id; 


            const movieOptional = await this._movieRepository.byId(firstTicketMovieId);
            if (!movieOptional.isPresent) {
                throw new NotFoundException(`Movie with ID ${firstTicketMovieId.value} (from order ${order.id.value}) not found.`);
            }
            const movie = movieOptional.value;

            const eventPayloadDetails = order.releaseTicketsAndClose(movie);
            await this._orderRepository.save(order);

            const ticketsReleasedEvent = new TicketsReleased(
                order.id.value, 
                eventPayloadDetails,
                new Date()
            );
            await this._eventPublisher.publish(ticketsReleasedEvent);
            console.log(`[ReleaseTicketsUseCase] Tickets released for Order ${order.id.value}, status set to Closed. Event published.`);
        });
    }
}
