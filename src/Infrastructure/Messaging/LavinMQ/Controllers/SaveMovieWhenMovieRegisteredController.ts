import { SaveMovieInput } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { UseCase } from '@domaincrafters/application';
import { Guard, IllegalArgumentException } from '@domaincrafters/std'; 
import { AmqpController } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';

export interface MovieRegisteredMessage {
    id: string;
    title: string;
    duration: number;
    genres: string[];
    poster: string;
}

export class SaveMovieWhenMovieRegisteredController implements AmqpController<MovieRegisteredMessage> {
    private readonly saveMovieUseCase: UseCase<SaveMovieInput, void>;

    constructor(saveMovieUseCase: UseCase<SaveMovieInput, void>) {
        this.saveMovieUseCase = saveMovieUseCase;
    }

    async handle(request: MovieRegisteredMessage): Promise<void> {
        console.log('SaveMovieWhenMovieRegisteredController.handle INVOKED with request:', JSON.stringify(request, null, 2));
        this.validateRequest(request); 
        console.log('SaveMovieWhenMovieRegisteredController: Request validated.');
        const saveMovieInput: SaveMovieInput = {
            id: request.id,
            title: request.title,
            duration: request.duration,
            genres: request.genres,
            poster: request.poster,
        };
        try {
            await this.saveMovieUseCase.execute(saveMovieInput);
            console.log(`SaveMovieWhenMovieRegisteredController: Use case executed successfully for ID ${request.id}.`);
        } catch (error) {
            console.error(`SaveMovieWhenMovieRegisteredController: Error executing use case for ID ${request.id}:`, error);
            throw error; 
        }
    }

    private validateRequest(request: MovieRegisteredMessage): void {
        Guard.check(request.id, 'MovieRegisteredMessage.id').againstEmpty();
        Guard.check(request.title, 'MovieRegisteredMessage.title').againstEmpty();

        Guard.check(request.duration, 'MovieRegisteredMessage.duration').againstNegative();
        if (request.duration === 0) {
            throw new IllegalArgumentException('Movie duration cannot be zero (property: MovieRegisteredMessage.duration).');
        }

        Guard.check(request.genres, 'MovieRegisteredMessage.genres').againstEmpty('Movie genres cannot be an empty list (property: MovieRegisteredMessage.genres).');
        request.genres.forEach((genre, index) => Guard.check(genre, `MovieRegisteredMessage.genres[${index}]`).againstEmpty());

        Guard.check(request.poster, 'MovieRegisteredMessage.poster').againstEmpty();
        try {
            new URL(request.poster);
        } catch (_) {
            throw new IllegalArgumentException('Poster must be a valid URL (property: MovieRegisteredMessage.poster).');
        }
        console.log('SaveMovieWhenMovieRegisteredController: All validations passed for request.');
    }
}