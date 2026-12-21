
export default function Home() {
  const features = [
    {
      number: "01",
      title: "Report local issues",
      description:
        "Spotted a pothole, overflowing bin or water leak? Share the details and help bring attention to it.",
      icon: "📍",
    },
    {
      number: "02",
      title: "Track progress",
      description:
        "Follow submitted reports and see whether an issue is submitted, being addressed or resolved.",
      icon: "↗",
    },
    {
      number: "03",
      title: "Understand your area",
      description:
        "Explore reported issues on an interactive map and see the challenges affecting your neighbourhood.",
      icon: "⌖",
    },
  ];

  const issueTypes = [
    { icon: "🚧", name: "Road damage" },
    { icon: "🗑️", name: "Garbage" },
    { icon: "💧", name: "Water leakage" },
    { icon: "💡", name: "Streetlights" },
    { icon: "🌧️", name: "Drainage" },
    { icon: "🏗️", name: "Public infrastructure" },
  ];

  return (
    <main className="min-h-screen bg-[#F7F8F6] text-[#172A35]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-[#E6EAE7] bg-[#F7F8F6]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123D3A] text-xl text-white">
              ⌖
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight">
                Civic<span className="text-[#16877B]">Lens</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#82908C]">
                Community intelligence
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-[#52635F] md:flex">
            <a href="#about" className="transition hover:text-[#16877B]">
              About
            </a>
            <a href="/dashboard" className="transition hover:text-[#16877B]">
              Explore issues
            </a>
            <a href="/map" className="transition hover:text-[#16877B]">
              Neighbourhood map
            </a>
          </div>

          <a
            href="/report"
            className="rounded-lg bg-[#123D3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1B5750]"
          >
            Report an issue <span className="ml-1">↗</span>
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#DCECE5] opacity-70 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-20 md:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#CDE1D8] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.13em] text-[#28766A]">
              <span className="h-2 w-2 rounded-full bg-[#27A58D]" />
              Independent neighbourhood platform
            </div>

            <h2 className="max-w-3xl text-5xl font-black leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
              Better neighbourhoods start with{" "}
              <span className="text-[#16877B]">being heard.</span>
            </h2>

            <p className="mt-8 max-w-xl text-lg leading-8 text-[#697873]">
              CivicLens gives communities a simple way to report local civic
              issues, follow their progress and understand what's happening
              around them.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="/report"
                className="rounded-xl bg-[#123D3A] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#123D3A]/10 transition hover:-translate-y-1 hover:bg-[#1B5750]"
              >
                Report a problem <span className="ml-2">↗</span>
              </a>

              <a
                href="/dashboard"
                className="rounded-xl border border-[#D8E0DB] bg-white px-7 py-4 text-sm font-bold text-[#29433D] transition hover:border-[#16877B] hover:bg-[#F0F7F3]"
              >
                Explore reports
              </a>
            </div>

            <div className="mt-12 flex items-center gap-4 border-t border-[#E0E7E2] pt-7">
              <div className="flex -space-x-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F7F8F6] bg-[#D7E9DF] text-sm">🏙️</div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F7F8F6] bg-[#E8E3D3] text-sm">📍</div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F7F8F6] bg-[#DCE7F0] text-sm">🌱</div>
              </div>
              <p className="text-sm text-[#718079]">
                Built around local voices and community action.
              </p>
            </div>
          </div>

          {/* Decorative neighbourhood visual */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-5 rounded-[2rem] bg-[#DDECE4] rotate-3" />

            <div className="relative overflow-hidden rounded-[1.7rem] border border-[#E0E8E1] bg-white p-5 shadow-2xl shadow-[#183B30]/10">
              <div className="flex items-center justify-between border-b border-[#EDF0ED] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#8A9991]">
                    Local overview
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold">Your neighbourhood</h3>
                </div>
                <span className="rounded-full bg-[#E5F3EC] px-3 py-1.5 text-xs font-bold text-[#28766A]">
                  CivicLens
                </span>
              </div>

              <div className="relative mt-5 h-[290px] overflow-hidden rounded-2xl bg-[#EAF0E9]">
                <div className="absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "linear-gradient(35deg, transparent 47%, #FFFFFF 48%, #FFFFFF 52%, transparent 53%), linear-gradient(120deg, transparent 44%, #FFFFFF 45%, #FFFFFF 49%, transparent 50%), linear-gradient(90deg, transparent 48%, #FFFFFF 49%, #FFFFFF 53%, transparent 54%)",
                    backgroundSize: "150px 120px, 180px 150px, 120px 170px",
                  }}
                />

                <div className="absolute left-[8%] top-[12%] h-16 w-24 rounded-xl bg-[#D5E5D6]" />
                <div className="absolute right-[8%] top-[17%] h-20 w-28 rounded-xl bg-[#D5E5D6]" />
                <div className="absolute bottom-[12%] left-[12%] h-20 w-28 rounded-xl bg-[#D5E5D6]" />
                <div className="absolute bottom-[15%] right-[10%] h-16 w-24 rounded-xl bg-[#D5E5D6]" />

                <div className="absolute left-[44%] top-[28%] h-16 w-16 rounded-full bg-[#C4DDCE]" />
                <div className="absolute left-[47%] top-[32%] flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#16877B] text-xl text-white shadow-lg">
                  ⌖
                </div>

                <div className="absolute left-[9%] top-[43%] rounded-lg border border-[#E7ECE7] bg-white px-3 py-2 text-xs font-bold shadow-md">
                  Road issue
                </div>
                <div className="absolute right-[7%] top-[58%] rounded-lg border border-[#E7ECE7] bg-white px-3 py-2 text-xs font-bold shadow-md">
                  Water leak
                </div>
                <div className="absolute bottom-[8%] left-[36%] rounded-lg border border-[#E7ECE7] bg-white px-3 py-2 text-xs font-bold shadow-md">
                  Community map
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">See what's happening nearby</p>
                  <p className="mt-1 text-xs text-[#84918B]">
                    Explore reported issues on the map
                  </p>
                </div>
                <a
                  href="/map"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#123D3A] text-xl text-white transition hover:bg-[#1B5750]"
                  aria-label="Open map"
                >
                  ↗
                </a>
              </div>
            </div>

            <div className="absolute -bottom-7 -left-8 hidden rounded-xl border border-[#E5EBE5] bg-white px-5 py-4 shadow-xl sm:block">
              <p className="text-xs font-semibold text-[#8A9991]">A simple idea</p>
              <p className="mt-1 text-sm font-extrabold text-[#123D3A]">
                Notice. Report. Improve.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Issue categories */}
      <section className="border-y border-[#E6EAE7] bg-white py-14">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#16877B]">
                What can you report?
              </p>
              <h3 className="mt-3 text-3xl font-black tracking-tight">
                Small problems. Real impact.
              </h3>
            </div>
            <a
              href="/report"
              className="text-sm font-bold text-[#16877B] hover:text-[#123D3A]"
            >
              Submit a report ↗
            </a>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {issueTypes.map((issue) => (
              <a
                key={issue.name}
                href="/report"
                className="group rounded-xl border border-[#E8EDE8] bg-[#FAFBF9] p-5 transition hover:-translate-y-1 hover:border-[#A8D1C0] hover:bg-[#F0F7F3]"
              >
                <span className="text-2xl">{issue.icon}</span>
                <p className="mt-4 text-sm font-bold text-[#344B43] transition group-hover:text-[#16877B]">
                  {issue.name}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#16877B]">
              How CivicLens works
            </p>
            <h3 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
              Turning local observations into useful information.
            </h3>
            <p className="mt-5 leading-8 text-[#718079]">
              A neighbourhood is better understood when people can share what
              they see. CivicLens helps organise those observations in one
              accessible place.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="rounded-2xl border border-[#E3EAE4] bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#173C30]/5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{feature.icon}</span>
                  <span className="text-sm font-bold tracking-widest text-[#AAB8AF]">
                    {feature.number}
                  </span>
                </div>
                <h4 className="mt-9 text-xl font-extrabold">{feature.title}</h4>
                <p className="mt-4 text-sm leading-7 text-[#718079]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-20 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#123D3A] px-8 py-16 text-center text-white sm:px-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8BD2B9]">
            Be part of the change
          </p>
          <h3 className="mx-auto mt-5 max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">
            See something that needs attention?
          </h3>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-[#C3D8D0]">
            Share the issue with your community. Every useful report helps
            create a clearer picture of local challenges.
          </p>
          <a
            href="/report"
            className="mt-9 inline-flex rounded-xl bg-[#A7E2C5] px-8 py-4 text-sm font-extrabold text-[#123D3A] transition hover:-translate-y-1 hover:bg-white"
          >
            Make a report <span className="ml-2">↗</span>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E3EAE4] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 py-9 sm:flex-row sm:items-center lg:px-10">
          <div>
            <h4 className="text-lg font-black">
              Civic<span className="text-[#16877B]">Lens</span>
            </h4>
            <p className="mt-1 text-xs text-[#87938D]">
              An independent neighbourhood civic platform.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm font-medium text-[#68766F]">
            <a href="/dashboard" className="hover:text-[#16877B]">Dashboard</a>
            <a href="/map" className="hover:text-[#16877B]">Map</a>
            <a href="/report" className="hover:text-[#16877B]">Report</a>
          </div>

          <p className="text-xs text-[#9AA59F]">
            © 2026 CivicLens. Built for better neighbourhoods.
          </p>
        </div>
      </footer>
    </main>
  );
}
