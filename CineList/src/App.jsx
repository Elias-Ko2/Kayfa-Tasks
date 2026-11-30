import { movies, genreList } from "./data/movies";
import Header from "./component/header";
import Hero from "./component/hero";
import GenreSection from "./component/genre";
import Footer from "./component/footer";

function App() {
  const genres = [
    ...new Set([...genreList, ...movies.map((movie) => movie.genre)]),
  ];

  const topThreeMovies = [...movies]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      <Header />
      <Hero totalMovies={movies.length} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div id="top-rated" className="scroll-mt-16">
          <GenreSection title="🔥 Top 3 Highest Rated" movies={topThreeMovies} />
        </div>

        <div id="genres" className="scroll-mt-16 pt-4">
          {genres.map((genre) => {
            const genreMovies = movies.filter((movie) => movie.genre === genre);
            return (
              <GenreSection
                key={genre}
                title={genre}
                movies={genreMovies}
              />
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;