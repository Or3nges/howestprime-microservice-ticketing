import { UnitOfWork } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';

export class MockUnitOfWork implements UnitOfWork {
    public committed = false;
    async do<Output>(_action: () => Promise<Output>): Promise<Output> {
        try {
            const result = await _action();
            this.committed = true;
            return result;
        } catch (error) {
            throw error;
        }
    }
}
