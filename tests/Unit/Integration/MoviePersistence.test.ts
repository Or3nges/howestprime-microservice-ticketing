// import {
//     assert,
//     assertEquals,
//     assertExists,
//     assertNotEquals,
// } from '@std/assert';
// import { Config } from 'Howestprime.Ticketing/Infrastructure/Shared/mod.ts';
// import {
//     MongoDbClient,
//     MongoDbUnitOfWork,
//     DocumentMapper,
// } from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
// import {
//     MovieDocumentMapper,
//     MongoDbMovieRepository,
// } from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/mod.ts';
// import { Movie, MovieId } from 'Howestprime.Ticketing/Domain/mod.ts';
// import { MongoClient } from '@mongodb';
// import { UUID } from '@domaincrafters/std';

// Deno.test('Movie Persistence - Integration Tests', async (t) => {
//     const config = Config.create();
//     const protocol = config.get('PERSISTENCE_MONGO_DB_PROTOCOL');
//     const user = config.get('PERSISTENCE_MONGO_DB_USER');
//     const pass = config.get('PERSISTENCE_MONGO_DB_PASS');
//     const host = config.get('PERSISTENCE_MONGO_DB_HOST');
//     const port = config.get('PERSISTENCE_MONGO_DB_PORT');
//     const dbName = config.get('PERSISTENCE_MONGO_DB_NAME');
//     const options = config.get('PERSISTENCE_MONGO_DB_OPTIONS');
//     const directConnection = config.get('PERSISTENCE_MONGO_DB_DIRECT_CONNECTION') === 'true';

//     assert(dbName, `PERSISTENCE_MONGO_DB_NAME must be set in .env for this test. Current value: ${dbName}`);
//     assertNotEquals(dbName, '', `PERSISTENCE_MONGO_DB_NAME cannot be an empty string. Current value: ${dbName}`);


//     const connectionString = MongoDbClient.createConnectionString(
//         protocol,
//         host,
//         port,
//         options,
//         dbName,
//         user,
//         pass,
//     );

//     const mongoClientOptions = { directConnection };
//     const nativeMongoClient = new MongoClient(connectionString, mongoClientOptions);
//     let mongoDbClient: MongoDbClient | undefined;
//     let movieRepository: MongoDbMovieRepository | undefined;

//     try {
//         console.log(`[Test] Attempting to connect to MongoDB: ${connectionString} (dbName: ${dbName})`);
//         await nativeMongoClient.connect(); 
//         console.log('[Test] Native MongoClient connected.');

//         mongoDbClient = new MongoDbClient(nativeMongoClient); 

//         const movieMapper: DocumentMapper<Movie> = new MovieDocumentMapper();
//         movieRepository = new MongoDbMovieRepository(mongoDbClient, movieMapper);
//         console.log('[Test] MongoDbMovieRepository initialized.');
//     } catch (e) {
//         console.error('[Test] Failed to initialize MongoDB client or repository for tests:', e);
//         throw e; }

//     await t.step('should connect to MongoDB and confirm database name', async () => {
//         assertExists(mongoDbClient, 'MongoDbClient should be initialized.');
//         const adminDb = nativeMongoClient.db().admin(); 
//         const currentDb = nativeMongoClient.db().databaseName;
//         assertEquals(currentDb, dbName, `Connected to database '${currentDb}' but expected '${dbName}'`);
//         console.log(`[Test] Successfully connected to MongoDB. Current database: ${currentDb}`);
//         const dbs = await adminDb.listDatabases();
//         console.log('[Test] Available databases:', dbs.databases.map(db => db.name));
//         if (!dbs.databases.some(db => db.name === dbName) && dbName !== 'test') {
//             console.warn(`[Test] Database '${dbName}' not found in initial listDatabases() output. This is often normal before first write.`);
//         }
//         assertEquals(currentDb, dbName, `Connected to database '${currentDb}' but expected '${dbName}'`);
//     });



//     await t.step('should save a new movie to the database', async () => {
//         assertExists(movieRepository, 'MovieRepository should be initialized.');
//         assertExists(mongoDbClient, 'MongoDbClient should be initialized.');

//         const unitOfWork = new MongoDbUnitOfWork(mongoDbClient.session); 

//         const movieId = MovieId.create(UUID.create().toString());
//         const movieData = {
//             id: movieId,
//             title: 'Test Movie for Persistence',
//             duration: 120,
//             genres: ['Test', 'Integration'],
//             poster: 'https://example.com/test.jpg',
//         };
//         const newMovie = Movie.create(
//             movieData.id,
//             movieData.title,
//             movieData.duration,
//             movieData.genres,
//             movieData.poster,
//         );

//         await unitOfWork.do(async () => {
//             await movieRepository!.save(newMovie);
//         });
//         console.log(`[Test] Attempted to save movie with ID: ${movieId.value}`);

//         const foundMovieOptional = await movieRepository!.byId(movieId);
//         assert(foundMovieOptional.isPresent, `Movie with ID ${movieId.value} should be found after saving.`);
//         const foundMovie = foundMovieOptional.value;

//         assertEquals(foundMovie.id.value, movieId.value);
//         assertEquals(foundMovie.title, movieData.title);
//         assertEquals(foundMovie.duration, movieData.duration);
//         assertEquals(foundMovie.genres, movieData.genres);
//         assertEquals(foundMovie.poster, movieData.poster);
//         console.log(`[Test] Successfully saved and retrieved movie: ${foundMovie.title}`);

        
//     });

//     await t.step('should update an existing movie in the database', async () => {
//         assertExists(movieRepository, 'MovieRepository should be initialized.');
//         assertExists(mongoDbClient, 'MongoDbClient should be initialized.');
//         const unitOfWork = new MongoDbUnitOfWork(mongoDbClient.session);

//         const movieId = MovieId.create(UUID.create().toString());
//         const initialMovie = Movie.create(
//             movieId,
//             'Initial Title',
//             90,
//             ['Initial'],
//             'https://example.com/initial.jpg',
//         );
//         await unitOfWork.do(async () => {
//             await movieRepository!.save(initialMovie);
//         });
//         console.log(`[Test] Saved initial movie for update test: ${movieId.value}`);


//         const movieToUpdateOptional = await movieRepository!.byId(movieId);
//         assert(movieToUpdateOptional.isPresent, "Movie to update should exist.");
//         const movieToUpdate = movieToUpdateOptional.value;

//         const updatedTitle = 'Updated Test Movie Title';
//         movieToUpdate.updateDetails(
//             updatedTitle,
//             95,
//             ['Initial', 'Updated'],
//             'https://example.com/updated.jpg',
//         );

//         await unitOfWork.do(async () => {
//             await movieRepository!.save(movieToUpdate);
//         });
//         console.log(`[Test] Attempted to update movie: ${movieId.value}`);


//         const updatedMovieOptional = await movieRepository!.byId(movieId);
//         assert(updatedMovieOptional.isPresent, "Updated movie should be found.");
//         const updatedMovie = updatedMovieOptional.value;

//         assertEquals(updatedMovie.title, updatedTitle);
//         assertEquals(updatedMovie.duration, 95);
//         assertEquals(updatedMovie.genres, ['Initial', 'Updated']);
//         assertEquals(updatedMovie.poster, 'https://example.com/updated.jpg');
//         console.log(`[Test] Successfully updated and retrieved movie: ${updatedMovie.title}`);


//         await unitOfWork.do(async () => {
//             await movieRepository!.remove(updatedMovie);
//         });
//         console.log(`[Test] Cleaned up updated movie: ${movieId.value}`);
//     });


//     if (nativeMongoClient) {
//         await nativeMongoClient.close();
//         console.log('[Test] Native MongoClient connection closed.');
//     }
// });