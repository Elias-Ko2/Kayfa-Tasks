function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 border-t border-slate-800 py-8 mt-16 text-center text-slate-400 text-sm">
      <p className="font-semibold text-slate-200 text-base mb-1">CineList</p>
      <p>&copy; {currentYear} CineList. All rights reserved.</p>
    </footer>
  );
}

export default Footer;