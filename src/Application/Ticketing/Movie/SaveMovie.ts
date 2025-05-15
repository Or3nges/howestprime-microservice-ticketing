import { UseCase } from '@domaincrafters/application';
import {
    MovieRepository,
    UnitOfWork,
    MovieEventData,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import { Movie, MovieId } from 'Howestprime.Ticketing/Domain/mod.ts';
import { Optional } from '@domaincrafters/std';

export type SaveMovieInput = MovieEventData;

export class SaveMovie implements UseCase<SaveMovieInput, void> {
    private readonly _movieRepository: MovieRepository;
    private readonly _unitOfWork: UnitOfWork;

    constructor(
        movieRepository: MovieRepository,
        unitOfWork: UnitOfWork,
    ) {
        this._movieRepository = movieRepository;
        this._unitOfWork = unitOfWork;
    }

    async execute(input: SaveMovieInput): Promise<void> {
        await this._unitOfWork.do(async () => {
            const movieId = MovieId.create(input.id);
            const existingMovie: Optional<Movie> = await this._movieRepository.byId(movieId);

            let movie: Movie;
            if (existingMovie.isPresent) {
                movie = existingMovie.value;
                movie.updateDetails(
                    input.title,
                    input.duration,
                    input.genres,
                    input.poster,
                );
            } else {
                movie = Movie.create(
                    movieId,
                    input.title,
                    input.duration,
                    input.genres,
                    input.poster,
                );
            }
            await this._movieRepository.save(movie);
        });
        console.log(`Movie with ID ${input.id} saved/updated successfully via SaveMovie use case.`);
    }
}