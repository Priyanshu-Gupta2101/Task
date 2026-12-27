import Logo from "./Logo";

const COLUMNS = [
  { title: "Categories", links: ["Website builders", "Web hosting", "Online stores", "Email marketing"] },
  { title: "Company", links: ["About us", "How we test", "Careers", "Contact"] },
  { title: "Legal", links: ["Privacy policy", "Terms of service", "Cookie settings", "Accessibility"] },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Independent, hands-on reviews of the software that runs small businesses. Reader-supported
            since 2019.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-semibold text-ink">{col.title}</h2>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l}>
                  <a href="#top" className="text-sm text-muted hover:text-accent">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:justify-between">
          <p>&copy; 2026 Shortlisted Media. A fictional publication — all brands are made up.</p>
          <p>United States · English</p>
        </div>
      </div>
    </footer>
  );
}
