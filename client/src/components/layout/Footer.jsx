function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-800 bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 py-12">

        <div className="grid gap-10 md:grid-cols-3">

          {/* Logo */}
          <div>
            <h2 className="text-3xl font-bold text-purple-500">
              🎲 TruthVerse
            </h2>

            <p className="mt-4 text-slate-400">
              Play. Laugh. Connect.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold">
              Quick Links
            </h3>

            <ul className="mt-4 space-y-2 text-slate-400">
              <li className="hover:text-purple-400 cursor-pointer">
                Home
              </li>

              <li className="hover:text-purple-400 cursor-pointer">
                Features
              </li>

              <li className="hover:text-purple-400 cursor-pointer">
                How It Works
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-lg font-semibold">
              Resources
            </h3>

            <ul className="mt-4 space-y-2 text-slate-400">
              <li className="hover:text-purple-400 cursor-pointer">
                Privacy Policy
              </li>

              <li className="hover:text-purple-400 cursor-pointer">
                Terms & Conditions
              </li>

              <li className="hover:text-purple-400 cursor-pointer">
                Contact
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-12 border-t border-slate-800 pt-6 text-center text-slate-500">
          © 2026 TruthVerse. Built with ❤️ using MERN Stack.
        </div>

      </div>
    </footer>
  );
}

export default Footer;