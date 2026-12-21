
"use client";

import dynamic from "next/dynamic";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center py-24">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#DCE7DF] border-t-[#16877B]"></div>
        <p className="text-sm text-[#718079]">
          Loading Anna Nagar map...
        </p>
      </div>
    </div>
  ),
});

export default function MapPage() {
  return (
    <main className="min-h-screen bg-[#F7F8F6] px-4 py-8 text-[#172A35] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">

        {/* Navigation */}
        <div className="mb-8 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#285B50] transition hover:text-[#16877B]"
          >
            <span>←</span>
            Back to Home
          </a>

          <span className="rounded-full border border-[#DCE7DF] bg-white px-3 py-1.5 text-xs font-semibold text-[#16877B]">
            CivicLens
          </span>
        </div>

        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#16877B]"></span>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16877B]">
              Explore your neighbourhood
            </p>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#172A35] sm:text-4xl">
            Neighbourhood Map
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#718079] sm:text-base">
            Explore reported civic issues across Anna Nagar, Chennai.
            Discover their locations and follow their progress.
          </p>
        </div>

        {/* Map content */}
        <MapView />

        {/* Footer */}
        <div className="mt-8 flex flex-col gap-2 border-t border-[#E3EAE4] pt-5 text-xs text-[#8A9890] sm:flex-row sm:items-center sm:justify-between">
          <p>
            CivicLens — Independent community civic reporting platform.
          </p>
          <p>
            Map data © OpenStreetMap contributors.
          </p>
        </div>

      </div>
    </main>
  );
}
