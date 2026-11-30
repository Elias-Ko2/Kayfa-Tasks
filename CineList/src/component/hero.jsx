function Hero({ totalMovies }) {
  return (
    <section className="bg-gradient-to-b from-slate-950 to-slate-900 py-16 px-4 text-center border-b border-slate-800">
      <div className="max-w-3xl mx-auto">
        <span className="inline-block bg-amber-400/10 text-amber-400 text-xs font-semibold px-3 py-1 rounded-full mb-4">
        Now Showing: {totalMovies} Movies</span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight text-balance mb-4">
        Discover Your Next Favorite Movie</h1>
        <p className="text-slate-400 text-lg mb-8">
          Browse top-rated cinema releases by genre and check live seat availability before booking.
        </p>
        <a href="#genres" className="inline-block bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3 rounded-lg transition">
        Browse Movies</a>
      </div>
    </section>
  );
}

export default Hero;