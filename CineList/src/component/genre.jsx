import MovieCard from "./cards";

function GenreSection({ title, movies }) {
  return (
    <section className="mb-14">
      <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-3">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <span className="text-sm text-slate-400">{movies.length} {movies.length === 1 ? "movie" : "movies"}</span>
      </div>

      {movies.length === 0 ? (
        <div className="bg-slate-950/50 border border-slate-800 border-dashed rounded-xl p-8 text-center text-slate-400">
          No movies available in this category right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}

export default GenreSection;