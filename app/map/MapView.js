
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { supabase } from "../../lib/supabase";

const annaNagar = [13.0850, 80.2101];

const categories = [
  "All",
  "Pothole",
  "Garbage Accumulation",
  "Water Leakage",
  "Broken Streetlight",
  "Drainage Problem",
  "Damaged Public Infrastructure",
  "Other",
];

// Updated status colours
const statusColors = {
  Submitted: "#2563EB",
  "In Progress": "#D69E36",
  Resolved: "#16A36A",
};

function createIcon(status) {
  const color = statusColors[status] || "#2563EB";

  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: 22px;
        height: 22px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.25);
      "></div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function MapUpdater({ reports, resetKey }) {
  const map = useMap();
  const previousResetKey = useRef(resetKey);

  useEffect(() => {
    if (previousResetKey.current !== resetKey) {
      previousResetKey.current = resetKey;
      map.setView(annaNagar, 15);
      return;
    }

    if (reports.length > 0) {
      const positions = reports.map((report) => [
        Number(report.latitude),
        Number(report.longitude),
      ]);

      if (positions.length === 1) {
        map.setView(positions[0], 15);
      } else {
        map.fitBounds(positions, {
          padding: [50, 50],
          maxZoom: 15,
        });
      }
    } else {
      map.setView(annaNagar, 15);
    }
  }, [reports, resetKey, map]);

  return null;
}

export default function MapView() {
  const [reports, setReports] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [resetKey, setResetKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchReports();
  }, []);

  async function fetchReports() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Map fetch error:", error);
      setMessage("Unable to load reports: " + error.message);
      setReports([]);
    } else {
      const validReports = (data || []).filter(
        (report) =>
          report.latitude !== null &&
          report.longitude !== null &&
          Number.isFinite(Number(report.latitude)) &&
          Number.isFinite(Number(report.longitude))
      );

      setReports(validReports);
    }

    setLoading(false);
  }

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const categoryMatch =
        categoryFilter === "All" ||
        report.category === categoryFilter;

      const statusMatch =
        statusFilter === "All" ||
        report.status === statusFilter;

      return categoryMatch && statusMatch;
    });
  }, [reports, categoryFilter, statusFilter]);

  function resetMap() {
    setCategoryFilter("All");
    setStatusFilter("All");
    setResetKey((previous) => previous + 1);
  }

  const submittedCount = filteredReports.filter(
    (report) => report.status === "Submitted"
  ).length;

  const progressCount = filteredReports.filter(
    (report) => report.status === "In Progress"
  ).length;

  const resolvedCount = filteredReports.filter(
    (report) => report.status === "Resolved"
  ).length;

  return (
    <div className="space-y-6">

      {/* Map introduction */}
      <div className="rounded-2xl border border-[#E3EAE4] bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#16877B]"></span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#16877B]">
                Live issue map
              </span>
            </div>

            <h2 className="text-xl font-bold text-[#172A35] sm:text-2xl">
              Explore reported issues
            </h2>

            <p className="mt-1 text-sm text-[#718079]">
              View reported civic issues and track their current status.
            </p>
          </div>

          <button
            onClick={fetchReports}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE7DF] bg-[#F7FAF7] px-4 py-2.5 text-sm font-semibold text-[#285B50] transition hover:bg-[#EDF5EF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="text-lg">↻</span>
            {loading ? "Refreshing..." : "Refresh map"}
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

        <div className="rounded-2xl border border-[#E3EAE4] bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-[#718079]">
            Total on map
          </p>
          <p className="mt-2 text-2xl font-bold text-[#172A35]">
            {filteredReports.length}
          </p>
          <p className="mt-1 text-xs text-[#8A9890]">
            With coordinates
          </p>
        </div>

        <div className="rounded-2xl border border-[#E3EAE4] bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-[#718079]">
            Submitted
          </p>
          <p className="mt-2 text-2xl font-bold text-[#2563EB]">
            {submittedCount}
          </p>
          <p className="mt-1 text-xs text-[#8A9890]">
            Awaiting action
          </p>
        </div>

        <div className="rounded-2xl border border-[#E3EAE4] bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-[#718079]">
            In progress
          </p>
          <p className="mt-2 text-2xl font-bold text-[#C18A22]">
            {progressCount}
          </p>
          <p className="mt-1 text-xs text-[#8A9890]">
            Being addressed
          </p>
        </div>

        <div className="rounded-2xl border border-[#E3EAE4] bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-[#718079]">
            Resolved
          </p>
          <p className="mt-2 text-2xl font-bold text-[#16A36A]">
            {resolvedCount}
          </p>
          <p className="mt-1 text-xs text-[#8A9890]">
            Marked resolved
          </p>
        </div>

      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#E3EAE4] bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-1">
          <h3 className="font-bold text-[#172A35]">
            Filter reports
          </h3>
          <p className="text-sm text-[#718079]">
            Narrow down the map by issue category or status.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#52645B]">
              Issue category
            </label>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] p-3 text-sm text-[#263B35] outline-none transition focus:border-[#16877B] focus:ring-2 focus:ring-[#16877B]/10"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All categories" : category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#52645B]">
              Report status
            </label>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] p-3 text-sm text-[#263B35] outline-none transition focus:border-[#16877B] focus:ring-2 focus:ring-[#16877B]/10"
            >
              <option value="All">All statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={resetMap}
              className="w-full rounded-xl border border-[#C9DDD0] bg-[#EDF5EF] p-3 text-sm font-semibold text-[#285B50] transition hover:bg-[#DFEDE3]"
            >
              Reset filters & map
            </button>
          </div>

        </div>
      </div>

      {/* Map section */}
      <div className="overflow-hidden rounded-2xl border border-[#E3EAE4] bg-white shadow-sm">

        <div className="flex flex-col gap-3 border-b border-[#E8EEE9] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-bold text-[#172A35]">
              Neighbourhood map
            </h3>
            <p className="mt-1 text-xs text-[#718079]">
              Select a marker to view its report details.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            {[
              { label: "Submitted", color: "#2563EB" },
              { label: "In Progress", color: "#D69E36" },
              { label: "Resolved", color: "#16A36A" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                ></span>
                <span className="text-xs text-[#64746B]">
                  {item.label}
                </span>
              </div>
            ))}

          </div>
        </div>

        {message && (
          <div className="m-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {message}
          </div>
        )}

        {loading && reports.length === 0 ? (
          <div className="flex h-[450px] flex-col items-center justify-center gap-3 bg-[#F5F8F5]">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#DCE7DF] border-t-[#16877B]"></div>
            <p className="text-sm text-[#718079]">
              Loading neighbourhood map...
            </p>
          </div>
        ) : (
          <div className="relative p-3 sm:p-4">
            <MapContainer
              center={annaNagar}
              zoom={15}
              scrollWheelZoom={true}
              style={{
                height: "550px",
                width: "100%",
                borderRadius: "14px",
                zIndex: 0,
              }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapUpdater
                reports={filteredReports}
                resetKey={resetKey}
              />

              {filteredReports.map((report) => (
                <Marker
                  key={report.id}
                  position={[
                    Number(report.latitude),
                    Number(report.longitude),
                  ]}
                  icon={createIcon(report.status)}
                >
                  <Popup>
                    <div className="min-w-[190px] space-y-2">
                      <strong className="block text-sm text-[#172A35]">
                        {report.title}
                      </strong>

                      <p className="text-xs text-gray-600">
                        {report.category}
                      </p>

                      <div className="text-xs text-gray-600">
                        <strong>Status:</strong> {report.status}
                      </div>

                      <div className="text-xs text-gray-600">
                        <strong>Location:</strong> {report.location}
                      </div>

                      <div className="text-xs text-gray-500">
                        <strong>Date:</strong>{" "}
                        {new Date(
                          report.created_at || report.date
                        ).toLocaleDateString()}
                      </div>

                      <a
                        href={`/report/${report.id}`}
                        className="inline-block pt-1 text-xs font-semibold text-teal-700 hover:underline"
                      >
                        View full report →
                      </a>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-[#E8EEE9] bg-[#FAFCFA] px-5 py-4 text-xs text-[#718079] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing {filteredReports.length} of {reports.length} reports with coordinates
          </p>
          <p>
            Map data © OpenStreetMap contributors
          </p>
        </div>

      </div>

      {/* Helpful note */}
      <div className="rounded-xl border border-[#DCE9DF] bg-[#F0F6F0] p-4">
        <p className="text-sm font-semibold text-[#285B50]">
          About the map
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[#64746B]">
          Only reports with valid location coordinates appear on the map.
          Use the filters to explore different types of civic issues and
          track their reported progress.
        </p>
      </div>

    </div>
  );
}
