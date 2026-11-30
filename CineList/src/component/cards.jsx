function MovieCard({ movie }) {
  const isSoldOut = movie.seats === 0;
  const isTopRated = movie.rating >= 8.5;

  let seatsLabel = "Available";
  let seatsColor = "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";

  if (isSoldOut) {
    seatsLabel = "Sold out";
    seatsColor = "bg-red-500/20 text-red-400 border-red-500/30";
  } else if (movie.seats <= 4) {
    seatsLabel = `Only ${movie.seats} seats left`;
    seatsColor = "bg-amber-500/20 text-amber-400 border-amber-500/30";
  }

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col hover:border-slate-700 transition">
      <div className="relative h-72 overflow-hidden">
        <img
          src={movie.poster}
          alt={movie.title}
          className={`w-full h-full object-cover ${isSoldOut ? "grayscale opacity-60" : ""}`}/>


        {isTopRated && (
          <span className="absolute top-3 left-3 bg-amber-400 text-slate-950 text-xs font-extrabold px-2.5 py-1 rounded-md shadow">
            ★ Top rated
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{movie.genre}</span>
            <span>{movie.year}</span>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">{movie.title}</h3>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 mt-2">
          <span className="text-sm font-semibold text-amber-400">
            ★ {movie.rating.toFixed(1)}
          </span>

          <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${seatsColor}`}>
            {seatsLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

export default MovieCard;