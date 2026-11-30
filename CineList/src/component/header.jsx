function Header() {
  return (
    <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <a href="#" className="text-2xl font-bold text-amber-400">CineList</a>
        <nav className="flex gap-6 text-sm font-medium text-slate-300">
          <a href="#top-rated" className="hover:text-amber-400 transition">Top 3</a>
          <a href="#genres" className="hover:text-amber-400 transition">Movies</a>
        </nav>
      </div>
    </header>
  );
}

export default Header;