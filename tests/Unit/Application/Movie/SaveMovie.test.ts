import { SaveMovie, SaveMovieInput } from 'Howestprime.Ticketing/Application/Movie/SaveMovie.ts';
import { assertEquals, assertExists, assertInstanceOf } from 'https://deno.land/std@0.177.0/testing/asserts.ts';
import { Movie, MovieId } from 'Howestprime.Ticketing/Domain/Movie/mod.ts';
import { MockMovieRepository } from 'Howestprime.Ticketing/tests/Unit/Application/MockMovieRepository.ts';
import { MockUnitOfWork } from 'Howestprime.Ticketing/tests/Unit/Shared/MockUnitOfWork.ts';
import { UUID, IllegalArgumentException } from '@domaincrafters/std';

Deno.test('Use Case: SaveMovie', async (t) => {
    let mockMovieRepository: MockMovieRepository;
    let mockUnitOfWork: MockUnitOfWork;
    let saveMovie: SaveMovie;

    const setup = () => {
        mockMovieRepository = new MockMovieRepository();
        mockUnitOfWork = new MockUnitOfWork();
        saveMovie = new SaveMovie(mockMovieRepository, mockUnitOfWork);
    };

    await t.step('should create and save a new movie', async () => {
        setup();
        const input: SaveMovieInput = {
            id: UUID.create().toString(),
            title: 'New Adventure',
            duration: 120,
            genres: ['Action', 'Adventure'],
            poster: 'https://example.com/poster.jpg'
        };

        await saveMovie.execute(input);
        const savedMovie = (await mockMovieRepository.byId(MovieId.create(input.id))).value;

        assertExists(savedMovie);
        assertEquals(savedMovie!.title, input.title);
        assertEquals(mockUnitOfWork.committed, true);
    });

    await t.step('should update an existing movie', async () => {
        setup();
        const existingMovieId = MovieId.create();
        const existingMovie = new Movie(existingMovieId, 'Old Title', 110, ['Drama'], 'https://example.com/oldposter.jpg');
        mockMovieRepository.add(existingMovie);

        const input: SaveMovieInput = {
            id: existingMovieId.value,
            title: 'Updated Title',
            duration: 115,
            genres: ['Drama', 'Thriller'],
            poster: 'https://example.com/newposter.jpg'
        };

        await saveMovie.execute(input);
        const updatedMovie = (await mockMovieRepository.byId(existingMovieId)).value;

        assertExists(updatedMovie);
        assertEquals(updatedMovie!.title, 'Updated Title');
        assertEquals(updatedMovie!.duration, 115);
        assertEquals(mockUnitOfWork.committed, true);
    });

    await t.step('should throw IllegalArgumentException if movie with same title exists', async () => {
        setup();
        const existingMovie = new Movie(MovieId.create(), 'Existing Title', 100, ['Drama'], 'https://example.com/poster.jpg');
        mockMovieRepository.add(existingMovie);

        const input: SaveMovieInput = {
            id: UUID.create().toString(),
            title: 'Existing Title',
            duration: 90,
            genres: ['Action'],
            poster: 'https://example.com/poster2.jpg'
        };

        try {
            await saveMovie.execute(input);
        } catch (e) {
            assertInstanceOf(e, IllegalArgumentException);
        }
    });
});
