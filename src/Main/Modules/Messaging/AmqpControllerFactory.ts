import { IllegalStateException } from '@domaincrafters/std';
import { ServiceProvider } from '@domaincrafters/di';
import { ConsumerContext } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/Amqp/mod.ts';
import {
    AmqpController,
    ControllerFactory,
} from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';

import { SaveMovie } from 'Howestprime.Ticketing/Application/mod.ts';

import {
    MovieRepository,
    UnitOfWork,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';

import {
    SaveMovieWhenMovieRegisteredController,
    type MovieRegisteredMessage,
    SaveMovieWhenMovieDetailsChangedController,
    type MovieDetailsChangedMessage,
} from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/mod.ts';

export class AmqpControllerFactory implements ControllerFactory {
    private readonly _serviceProvider: ServiceProvider;

    constructor(serviceProvider: ServiceProvider) {
        this._serviceProvider = serviceProvider;
    }

    async create(consumerContext: ConsumerContext): Promise<AmqpController<unknown>> {
        const operationId: string = consumerContext.operationId;

        switch (operationId) {
            case 'SaveMovieWhenMovieRegistered':
                return await this.createSaveMovieWhenMovieRegisteredController();
            case 'SaveMovieWhenMovieDetailsChanged':
                return await this.createSaveMovieWhenMovieDetailsChangedController();

            default:
                throw new IllegalStateException(
                    `OperationID '${operationId}' not found in AmqpControllerFactory.`,
                );
        }
    }

    private async createSaveMovieWhenMovieRegisteredController(): Promise<AmqpController<MovieRegisteredMessage>> {
        const movieRepository =
            (await this._serviceProvider.getService<MovieRepository>('mongoDbMovieRepository')).value;
        const unitOfWork =
            (await this._serviceProvider.getService<UnitOfWork>('mongoDbUnitOfWork')).value;
        const saveMovieUseCase = new SaveMovie(movieRepository, unitOfWork);
        return new SaveMovieWhenMovieRegisteredController(saveMovieUseCase);
    }

    private async createSaveMovieWhenMovieDetailsChangedController(): Promise<AmqpController<MovieDetailsChangedMessage>> {
        const movieRepository =
            (await this._serviceProvider.getService<MovieRepository>('mongoDbMovieRepository')).value;
        const unitOfWork =
            (await this._serviceProvider.getService<UnitOfWork>('mongoDbUnitOfWork')).value;
        const saveMovieUseCase = new SaveMovie(movieRepository, unitOfWork);
        return new SaveMovieWhenMovieDetailsChangedController(saveMovieUseCase);
    }

}