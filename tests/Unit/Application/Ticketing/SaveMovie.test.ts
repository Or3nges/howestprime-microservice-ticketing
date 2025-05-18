import { assertEquals, assertExists, assertInstanceOf, assert } from '@std/assert';
import { SaveMovie, SaveMovieInput } from 'Howestprime.Ticketing/Application/Ticketing/Movie/SaveMovie.ts';
import { Movie, MovieId } from 'Howestprime.Ticketing/Domain/mod.ts';
import { MockUnitOfWork } from 'Howestprime.Ticketing/tests/Unit/Shared/mod.ts';
import { MockMovieRepository } from './MockMovieRepository.ts';
import { UUID } from '@domaincrafters/std';

Deno.test('Application: SaveMovie Use Case', async (t) => {
    let mockMovieRepository: MockMovieRepository;
    let mockUnitOfWork: MockUnitOfWork;
    let saveMovieUseCase: SaveMovie;

    const setup = () => {
        mockMovieRepository = new MockMovieRepository();
        mockUnitOfWork = new MockUnitOfWork();
        saveMovieUseCase = new SaveMovie(mockMovieRepository, mockUnitOfWork);
    };

    await t.step('should create a new movie if it does not exist', async () => {
        setup();
        const input: SaveMovieInput = {
            id: UUID.create().toString(),
            title: 'New Test Movie',
            duration: 120,
            genres: ['Test', 'New'],
            poster: 'https://example.com/new.jpg',
        };

        let uowDoCalled = false;
        const originalDo = mockUnitOfWork.do;
        mockUnitOfWork.do = async <Output>(action: () => Promise<Output>): Promise<Output> => {
            uowDoCalled = true;
            return originalDo.call(mockUnitOfWork, action) as Promise<Output>;
        };

        await saveMovieUseCase.execute(input);

        assert(uowDoCalled, "UnitOfWork.do should have been called");
        assertExists(mockMovieRepository.byId_wasCalled_withId);
        assertEquals(mockMovieRepository.byId_wasCalled_withId!.value, input.id);

        assertExists(mockMovieRepository.save_wasCalled_withMovie);
        const savedMovie = mockMovieRepository.save_wasCalled_withMovie!;
        assertInstanceOf(savedMovie, Movie);
        assertEquals(savedMovie.id.value, input.id);
        assertEquals(savedMovie.title, input.title);
        assertEquals(savedMovie.duration, input.duration);
        assertEquals(savedMovie.poster, input.poster);

        const movieFromRepo = await mockMovieRepository.byId(MovieId.create(input.id));
        assert(movieFromRepo.isPresent, "Movie should be present in mock repo after save."); 
        assertEquals(movieFromRepo.value.title, input.title);
    });

    await t.step('should update an existing movie if it exists', async () => {
        setup();
        const existingMovieId = MovieId.create(UUID.create().toString());
        const existingMovie = new Movie(
            existingMovieId,
            'Old Title',
            90,
            ['OldGenre'],
            'https://example.com/old.jpg',
        );
        mockMovieRepository.add(existingMovie);

        const input: SaveMovieInput = {
            id: existingMovieId.value,
            title: 'Updated Test Movie',
            duration: 95,
            genres: ['OldGenre', 'Updated'],
            poster: 'https://example.com/updated.jpg',
        };

        let uowDoCalled = false;
        const originalDo = mockUnitOfWork.do;
        mockUnitOfWork.do = async <Output>(action: () => Promise<Output>): Promise<Output> => {
            uowDoCalled = true;
            return originalDo.call(mockUnitOfWork, action) as Promise<Output>;
        };

        await saveMovieUseCase.execute(input);

        assert(uowDoCalled, "UnitOfWork.do should have been called");
        assertExists(mockMovieRepository.byId_wasCalled_withId);
        assertEquals(mockMovieRepository.byId_wasCalled_withId!.value, input.id);

        assertExists(mockMovieRepository.save_wasCalled_withMovie);
        const updatedMovie = mockMovieRepository.save_wasCalled_withMovie!;
        assertInstanceOf(updatedMovie, Movie);
        assertEquals(updatedMovie.id.value, input.id);
        assertEquals(updatedMovie.title, input.title);
        assertEquals(updatedMovie.duration, input.duration);
        assertEquals(updatedMovie.genres, input.genres);
        assertEquals(updatedMovie.poster, input.poster);

        const movieFromRepo = await mockMovieRepository.byId(existingMovieId);
        assert(movieFromRepo.isPresent, "Updated movie should be present in mock repo.");
        assertEquals(movieFromRepo.value.title, input.title);
    });
});

export { MockMovieRepository };
