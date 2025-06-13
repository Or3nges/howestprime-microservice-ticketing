import { Movie, MovieId, MovieRepository } from 'Howestprime.Ticketing/Domain/mod.ts';
import { Optional } from '@domaincrafters/std';

export class MockMovieRepository implements MovieRepository {
    public movies: Map<string, Movie> = new Map();
    public save_wasCalled_withMovie: Movie | undefined;
    public byId_wasCalled_withId: MovieId | undefined;
    public remove_wasCalled_withMovie: Movie | undefined;

    byId(id: MovieId): Promise<Optional<Movie>> {
        this.byId_wasCalled_withId = id;
        const movie = this.movies.get(id.value);
        return Promise.resolve(Optional.ofNullable<Movie>(movie));
    }

    save(entity: Movie): Promise<void> {
        this.save_wasCalled_withMovie = entity;
        this.movies.set(entity.id.value, entity);
        return Promise.resolve();
    }

    remove(entity: Movie): Promise<void> {
        this.remove_wasCalled_withMovie = entity;
        this.movies.delete(entity.id.value);
        return Promise.resolve();
    }

    reset(): void {
        this.movies.clear();
        this.save_wasCalled_withMovie = undefined;
        this.byId_wasCalled_withId = undefined;
        this.remove_wasCalled_withMovie = undefined;
    }

    add(movie: Movie): void {
        this.movies.set(movie.id.value, movie);
    }
}