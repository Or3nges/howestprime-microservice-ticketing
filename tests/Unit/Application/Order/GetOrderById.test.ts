import { assertEquals, assertExists } from '@std/assert';
import { GetOrderById, GetOrderByIdInput } from 'Howestprime.Ticketing/Application/Order/GetOrderById.ts';
import { OrderByOrderIdQueryData, CustomerData, TicketData } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { MockGetOrderByIdQuery } from './MockGetOrderByIdQuery.ts';
import { UUID } from '@domaincrafters/std';

Deno.test('Application: GetOrderById Use Case', async (t) => {
    let mockGetOrderByIdQuery: MockGetOrderByIdQuery;
    let getOrderByIdUseCase: GetOrderById;

    const setup = () => {
        mockGetOrderByIdQuery = new MockGetOrderByIdQuery();
        getOrderByIdUseCase = new GetOrderById(mockGetOrderByIdQuery);
    };

    const sampleCustomer: CustomerData = {
        salutation: "Ms.",
        firstname: "Grace",
        lastname: "Hopper",
        email: "grace@example.com",
    };

    const sampleTicket: TicketData = {
        id: UUID.create().toString(),
        price: 15,
        movie: { id: UUID.create().toString(), image: "img.jpg", title: "Movie", duration: 120, genres: ["Sci-Fi"]},
        seat: {
            room: 'Room 1',
            number: 1,
        },
        date: new Date().toISOString(),
    };

    const sampleOrderData: OrderByOrderIdQueryData = {
        id: UUID.create().toString(),
        customer: sampleCustomer,
        items: [sampleTicket],
        price: 15,
    };

    await t.step('should return order data when query finds an order', async () => {
        setup();
        mockGetOrderByIdQuery.setFetchResult(sampleOrderData);
        const input: GetOrderByIdInput = { orderId: sampleOrderData.id };

        const result = await getOrderByIdUseCase.execute(input);

        assertExists(mockGetOrderByIdQuery.fetch_wasCalled_withOrderId);
        assertEquals(mockGetOrderByIdQuery.fetch_wasCalled_withOrderId, sampleOrderData.id);
        assertEquals(result, sampleOrderData);
    });
});