import {
    assertEquals,
    assertInstanceOf,
    assertThrows,
} from '@std/assert';
import { Movie, MovieId } from 'Howestprime.Ticketing/Domain/Movie/Movie.ts';
import { IllegalArgumentException, UUID } from '@domaincrafters/std';
import { assertIdIsValid } from "Howestprime.Ticketing/tests/Unit/Shared/mod.ts";


Deno.test('Domain: Movie Entity', async (t) => {
    const validId = MovieId.create(UUID.create().toString());
    const validTitle = 'Interstellar';
    const validDuration = 169;
    const validGenres = ['Sci-Fi', 'Drama', 'Adventure'];
    const validPoster = 'https://example.com/interstellar.jpg';

    await t.step('constructor should create a movie with valid properties and validate', () => {
        const movie = new Movie(validId, validTitle, validDuration, validGenres, validPoster);
        assertEquals(movie.id, validId);
        assertEquals(movie.title, validTitle);
        assertEquals(movie.duration, validDuration);
        assertEquals(movie.genres, validGenres);
        assertEquals(movie.poster, validPoster);
        assertIdIsValid(movie.id);
    });

    await t.step('create factory method should create a movie', () => {
        const movie = Movie.create(validId, validTitle, validDuration, validGenres, validPoster);
        assertInstanceOf(movie, Movie);
        assertEquals(movie.id, validId);
    });

    await t.step('updateDetails should modify properties and re-validate', () => {
        const movie = new Movie(validId, validTitle, validDuration, validGenres, validPoster);
        const newTitle = 'Interstellar: Extended Cut';
        const newDuration = 180;
        const newGenres = [...validGenres, 'Epic'];
        const newPoster = 'https://example.com/interstellar_extended.jpg';

        movie.updateDetails(newTitle, newDuration, newGenres, newPoster);

        assertEquals(movie.title, newTitle);
        assertEquals(movie.duration, newDuration);
        assertEquals(movie.genres, newGenres);
        assertEquals(movie.poster, newPoster);
    });

    await t.step('validateState should throw IllegalArgumentException for empty title', () => {
        assertThrows(
            () => new Movie(validId, '', validDuration, validGenres, validPoster),
            IllegalArgumentException,
            'title cannot be empty.',
        );
    });

    await t.step('validateState should throw IllegalArgumentException for negative duration', () => {
        assertThrows(
            () => new Movie(validId, validTitle, -10, validGenres, validPoster),
            IllegalArgumentException,
            'duration cannot be negative.',
        );
    });

    await t.step('validateState should throw IllegalArgumentException for zero duration', () => {
        assertThrows(
            () => new Movie(validId, validTitle, 0, validGenres, validPoster),
            IllegalArgumentException,
            'Movie duration cannot be zero (property: duration).',
        );
    });

    await t.step('validateState should throw IllegalArgumentException for empty genres array', () => {
        assertThrows(
            () => new Movie(validId, validTitle, validDuration, [], validPoster),
            IllegalArgumentException,
            'Movie genres cannot be an empty list (property: genres).',
        );
    });

    await t.step('validateState should throw IllegalArgumentException for genre array with empty string', () => {
        assertThrows(
            () => new Movie(validId, validTitle, validDuration, ['Sci-Fi', ''], validPoster),
            IllegalArgumentException,
            'genres[1] cannot be empty.',
        );
    });

    await t.step('validateState should throw IllegalArgumentException for empty poster URL', () => {
        assertThrows(
            () => new Movie(validId, validTitle, validDuration, validGenres, ''),
            IllegalArgumentException,
            'poster cannot be empty.',
        );
    });

    await t.step('validateState should throw IllegalArgumentException for invalid poster URL', () => {
        assertThrows(
            () => new Movie(validId, validTitle, validDuration, validGenres, 'not-a-url'),
            IllegalArgumentException,
            'Poster must be a valid URL (property: poster).',
        );
    });

    await t.step('constructor should use provided valid ID', () => {
        const specificIdValue = UUID.create().toString();
        const specificId = MovieId.create(specificIdValue);
        const movie = new Movie(specificId, validTitle, validDuration, validGenres, validPoster);
        assertEquals(movie.id.value, specificIdValue);
    });

     await t.step('MovieId.create should create a valid UUID by default', () => {
        const movieId = MovieId.create();
        assertIdIsValid(movieId);
    });

    await t.step('MovieId.create should use provided string if valid UUID', () => {
        const uuidString = UUID.create().toString();
        const movieId = MovieId.create(uuidString);
        assertEquals(movieId.value, uuidString);
        assertIdIsValid(movieId);
    });

    await t.step('MovieId.create should throw if provided string is not a valid UUID', () => {
        assertThrows(
            () => MovieId.create("not-a-uuid"),
            IllegalArgumentException,
        );
    });
});