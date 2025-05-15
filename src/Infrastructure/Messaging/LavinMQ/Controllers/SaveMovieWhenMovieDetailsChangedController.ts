import { SaveMovieInput } from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { UseCase } from '@domaincrafters/application';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';
import { AmqpController } from 'Howestprime.Ticketing/Infrastructure/Messaging/LavinMQ/Shared/mod.ts';

export interface MovieDetailsChangedMessage {
    id: string;
    title: string;
    duration: number;
    genres: string[];
    poster: string;
}

export class SaveMovieWhenMovieDetailsChangedController implements AmqpController<MovieDetailsChangedMessage> {
    private readonly saveMovieUseCase: UseCase<SaveMovieInput, void>;

    constructor(saveMovieUseCase: UseCase<SaveMovieInput, void>) {
        this.saveMovieUseCase = saveMovieUseCase;
    }

    async handle(request: MovieDetailsChangedMessage): Promise<void> {
        console.log('SaveMovieWhenMovieDetailsChangedController.handle INVOKED with request:', JSON.stringify(request, null, 2));
        this.validateRequest(request);
        console.log('SaveMovieWhenMovieDetailsChangedController: Request validated.');
        const saveMovieInput: SaveMovieInput = {
            id: request.id,
            title: request.title,
            duration: request.duration,
            genres: request.genres,
            poster: request.poster,
        };
        try {
            await this.saveMovieUseCase.execute(saveMovieInput);
            console.log(`SaveMovieWhenMovieDetailsChangedController: Use case executed successfully for ID ${request.id}.`);
        } catch (error) {
            console.error(`SaveMovieWhenMovieDetailsChangedController: Error executing use case for ID ${request.id}:`, error);
            throw error;
        }
    }

    private validateRequest(request: MovieDetailsChangedMessage): void {
        Guard.check(request.id, 'MovieDetailsChangedMessage.id').againstEmpty();
        Guard.check(request.title, 'MovieDetailsChangedMessage.title').againstEmpty();

        Guard.check(request.duration, 'MovieDetailsChangedMessage.duration').againstNegative();
        if (request.duration === 0) {
            throw new IllegalArgumentException('Movie duration cannot be zero (property: MovieDetailsChangedMessage.duration).');
        }

        Guard.check(request.genres, 'MovieDetailsChangedMessage.genres').againstEmpty('Movie genres cannot be an empty list (property: MovieDetailsChangedMessage.genres).');
        request.genres.forEach((genre, index) => Guard.check(genre, `MovieDetailsChangedMessage.genres[${index}]`).againstEmpty());
        
        Guard.check(request.poster, 'MovieDetailsChangedMessage.poster').againstEmpty();
        try {
            new URL(request.poster);
        } catch (_) {
            throw new IllegalArgumentException('Poster must be a valid URL (property: MovieDetailsChangedMessage.poster).');
        }
        console.log('SaveMovieWhenMovieDetailsChangedController: All validations passed for request.');
    }
}