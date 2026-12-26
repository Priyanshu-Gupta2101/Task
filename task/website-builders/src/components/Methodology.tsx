const CRITERIA = [
  {
    weight: 30,
    title: "Ease of use",
    body: "We time how long a first-time user takes to publish a five-page site, and note every point of friction.",
  },
  {
    weight: 30,
    title: "Features",
    body: "Templates, commerce, SEO, blogging and integrations — tested on real projects, not spec sheets.",
  },
  {
    weight: 25,
    title: "Value",
    body: "What you actually pay over two years, including renewals, transaction fees and must-have add-ons.",
  },
  {
    weight: 15,
    title: "Support",
    body: "We contact every support channel with the same five questions and grade speed and accuracy.",
  },
];

export default function Methodology() {
  return (
    <section id="methodology" aria-labelledby="methodology-title" className="scroll-mt-20">
      <div className="grid gap-8 rounded-3xl bg-ink p-6 text-white sm:p-10 lg:grid-cols-[1fr_2fr] lg:gap-12">
        <div>
          <p className="text-sm font-semibold tracking-[0.14em] text-[#9fb2ff] uppercase">Methodology</p>
          <h2 id="methodology-title" className="mt-2 font-display text-3xl font-semibold tracking-tight">
            How we score
          </h2>
          <p className="mt-3 leading-relaxed text-white/75">
            Every builder is scored out of 10 across four weighted criteria by at least two editors.
            Scores are re-tested every quarter.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {CRITERIA.map((c) => (
            <li key={c.title} className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-semibold">{c.title}</h3>
                <span className="font-display text-2xl font-semibold text-[#ffd27a]">{c.weight}%</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                <div className="h-full rounded-full bg-[#ffd27a]" style={{ width: `${c.weight}%` }} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{c.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
