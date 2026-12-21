
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { supabase } from "../../lib/supabase";

export default function Dashboard() {
  const router = useRouter();

  const [reports, setReports] = useState([]);
  const [imageUrls, setImageUrls] = useState({});
  const [filter, setFilter] = useState("All");
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // ADMIN AUTHENTICATION
  useEffect(() => {
    let active = true;

    async function checkAdmin() {
      const { data: sessionData } =
        await supabase.auth.getSession();

      if (!sessionData.session) {
        if (active) {
          setIsAdmin(false);
          setAuthChecked(true);
        }
        return;
      }

      const { data, error } = await supabase.rpc("is_admin");

      if (active) {
        setIsAdmin(!error && data === true);
        setAuthChecked(true);
      }
    }

    checkAdmin();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      Promise.resolve().then(() => checkAdmin());
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // FETCH REPORTS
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
      console.error("Fetch error:", error);
      setMessage("Unable to load reports: " + error.message);
      setReports([]);
      setImageUrls({});
      setLoading(false);
      return;
    }

    const loadedReports = data || [];
    setReports(loadedReports);

    const urls = {};

    await Promise.all(
      loadedReports.map(async (report) => {
        if (!report.image) return;

        const { data: imageData, error: imageError } =
          await supabase.storage
            .from("report-images")
            .createSignedUrl(report.image, 3600);

        if (imageError) {
          console.error("Image URL error:", imageError);
          return;
        }

        urls[report.id] = imageData.signedUrl;
      })
    );

    setImageUrls(urls);
    setLoading(false);
  }

  // AVAILABLE CATEGORIES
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

  // CATEGORY ANALYTICS
  const categoryData = useMemo(() => {
    const counts = {};

    reports.forEach((report) => {
      const category = report.category || "Uncategorized";
      counts[category] = (counts[category] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([category, count]) => ({
        category,
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [reports]);

  // MONTHLY REPORTING TRENDS
  const monthlyData = useMemo(() => {
    const counts = {};

    reports.forEach((report) => {
      const reportDate = new Date(
        report.created_at || report.date
      );

      if (Number.isNaN(reportDate.getTime())) return;

      const monthKey = `${reportDate.getFullYear()}-${String(
        reportDate.getMonth() + 1
      ).padStart(2, "0")}`;

      counts[monthKey] = (counts[monthKey] || 0) + 1;
    });

    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({
        month: new Date(
          Number(month.slice(0, 4)),
          Number(month.slice(5, 7)) - 1
        ).toLocaleDateString("en-IN", {
          month: "short",
          year: "numeric",
        }),
        reports: count,
      }));
  }, [reports]);

  // STATUS COUNTS
  const resolved = reports.filter(
    (report) => report.status === "Resolved"
  ).length;

  const inProgress = reports.filter(
    (report) => report.status === "In Progress"
  ).length;

  const submitted = reports.filter(
    (report) => report.status === "Submitted"
  ).length;

  const totalReports = reports.length;

  const resolutionRate =
    totalReports === 0
      ? 0
      : Math.round((resolved / totalReports) * 100);

  const pendingReports = submitted + inProgress;

  // UPDATE REPORT STATUS
  async function updateStatus(id, newStatus) {
    if (!isAdmin) {
      setMessage("You are not authorised to update reports.");
      return;
    }

    setMessage("Updating status...");

    const { data, error } = await supabase
      .from("reports")
      .update({ status: newStatus })
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Update error:", error);
      setMessage(
        "Status update failed. Please check your admin access."
      );
      return;
    }

    setReports((previousReports) =>
      previousReports.map((report) =>
        report.id === id
          ? { ...report, status: newStatus }
          : report
      )
    );

    setMessage("Report status updated successfully!");
  }

  // ADMIN LOGOUT
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage("Logout failed: " + error.message);
      return;
    }

    setIsAdmin(false);
    router.replace("/admin/login");
  }

  // FILTER REPORTS
  const filteredReports =
    filter === "All"
      ? reports
      : reports.filter((report) => report.category === filter);

  // STATUS BADGE
  function getStatusStyle(status) {
    if (status === "Resolved") {
      return "bg-[#E4F4EA] text-[#28784F] border-[#C8E8D3]";
    }

    if (status === "In Progress") {
      return "bg-[#FFF4DB] text-[#9A6B13] border-[#F1DFB6]";
    }

    return "bg-[#EDF0F1] text-[#596A70] border-[#DCE3E4]";
  }

  return (
    <main className="min-h-screen bg-[#F7F8F6] text-[#172A35]">

      {/* NAVIGATION */}
      <nav className="sticky top-0 z-40 border-b border-[#E3EAE4] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">

          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123D3A] text-xl text-white">
              ⌖
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight">
                Civic<span className="text-[#16877B]">Lens</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#82908C]">
                Community intelligence
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-7 text-sm font-semibold text-[#65756D] md:flex">
            <a href="/" className="hover:text-[#16877B]">
              Home
            </a>
            <a href="/dashboard" className="text-[#16877B]">
              Dashboard
            </a>
            <a href="/map" className="hover:text-[#16877B]">
              Map
            </a>
            <a href="/report" className="hover:text-[#16877B]">
              Report an issue
            </a>
          </div>

          <div className="flex items-center gap-2">
            {authChecked && (
              isAdmin ? (
                <button
                  onClick={handleLogout}
                  className="rounded-lg border border-[#E8D8D5] px-3 py-2 text-xs font-bold text-[#A34F43] transition hover:bg-[#FFF1EE] sm:px-4 sm:text-sm"
                >
                  Logout
                </button>
              ) : (
                <a
                  href="/admin/login"
                  className="rounded-lg border border-[#DCE6DF] px-3 py-2 text-xs font-bold text-[#526A60] transition hover:bg-[#F0F7F3] sm:px-4 sm:text-sm"
                >
                  Admin Login
                </a>
              )
            )}

            <button
              onClick={fetchReports}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-[#123D3A] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1B5750] disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              ↻ <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">

        {/* HEADER */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#16877B]">
              CIVICLENS / ANNA NAGAR
            </p>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
              Civic Dashboard
            </h1>

            <p className="mt-3 max-w-xl leading-7 text-[#75827C]">
              A clearer picture of civic issues and community reports
              across Anna Nagar, Chennai.
            </p>
          </div>

          <a
            href="/report"
            className="inline-flex w-fit items-center rounded-xl bg-[#123D3A] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#123D3A]/10 transition hover:-translate-y-1 hover:bg-[#1B5750]"
          >
            + Report an issue
          </a>
        </div>

        {/* ADMIN STATUS */}
        {authChecked && isAdmin && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-[#CBE6D5] bg-[#EDF7F0] p-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D6EDDF] text-[#28784F]">
              ✓
            </span>

            <div>
              <p className="font-bold text-[#28784F]">
                Administrator authenticated
              </p>
              <p className="mt-1 text-sm text-[#668573]">
                You can manage the status of submitted reports.
              </p>
            </div>
          </div>
        )}

        {/* MESSAGE */}
        {message && (
          <div className="mb-7 rounded-xl border border-[#D7E7DD] bg-white px-5 py-4 text-sm font-medium text-[#28766A]">
            {message}
          </div>
        )}

        {/* MAIN STATISTICS */}
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3">

          <div className="rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#77867E]">
                Total Reports
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F2ED] text-xl">
                📋
              </span>
            </div>

            <h2 className="mt-5 text-4xl font-black tracking-tight">
              {loading ? "—" : totalReports}
            </h2>

            <p className="mt-2 text-xs text-[#98A49D]">
              All submitted civic issues
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#77867E]">
                In Progress
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3DB] text-xl">
                ◷
              </span>
            </div>

            <h2 className="mt-5 text-4xl font-black tracking-tight text-[#B47B1B]">
              {loading ? "—" : inProgress}
            </h2>

            <p className="mt-2 text-xs text-[#98A49D]">
              Issues currently being addressed
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#77867E]">
                Resolved
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F3E9] text-xl">
                ✓
              </span>
            </div>

            <h2 className="mt-5 text-4xl font-black tracking-tight text-[#28784F]">
              {loading ? "—" : resolved}
            </h2>

            <p className="mt-2 text-xs text-[#98A49D]">
              Issues marked as resolved
            </p>
          </div>

        </div>

        {/* STATUS OVERVIEW */}
        <section className="mb-10 rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#16877B]">
              REPORT BREAKDOWN
            </p>
            <h2 className="mt-2 text-xl font-black">
              Report Status Overview
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#F5F7F5] p-5">
              <p className="text-sm font-medium text-[#7B8981]">
                Submitted
              </p>
              <p className="mt-3 text-3xl font-black">
                {loading ? "—" : submitted}
              </p>
            </div>

            <div className="rounded-xl bg-[#FFF8E9] p-5">
              <p className="text-sm font-medium text-[#9A762E]">
                In Progress
              </p>
              <p className="mt-3 text-3xl font-black text-[#B47B1B]">
                {loading ? "—" : inProgress}
              </p>
            </div>

            <div className="rounded-xl bg-[#EDF7F0] p-5">
              <p className="text-sm font-medium text-[#648B70]">
                Resolved
              </p>
              <p className="mt-3 text-3xl font-black text-[#28784F]">
                {loading ? "—" : resolved}
              </p>
            </div>
          </div>
        </section>

        {/* RESOLUTION STATISTICS */}
        <section className="mb-10">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#16877B]">
              PERFORMANCE
            </p>
            <h2 className="mt-2 text-2xl font-black">
              Resolution Statistics
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div className="rounded-2xl border border-[#E2EAE3] bg-white p-7 shadow-sm">
              <p className="text-sm font-semibold text-[#77867E]">
                Resolution Rate
              </p>

              <div className="mt-4 flex items-end justify-between gap-4">
                <h3 className="text-5xl font-black tracking-tight text-[#28784F]">
                  {loading ? "—" : `${resolutionRate}%`}
                </h3>
                <span className="text-2xl text-[#75AE88]">↗</span>
              </div>

              <div className="mt-6 h-3 w-full overflow-hidden rounded-full bg-[#E9EFEA]">
                <div
                  className="h-full rounded-full bg-[#46A574] transition-all duration-700"
                  style={{
                    width: loading ? "0%" : `${resolutionRate}%`,
                  }}
                />
              </div>

              <p className="mt-4 text-xs leading-5 text-[#89968E]">
                Percentage of all reports marked as resolved.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2EAE3] bg-white p-7 shadow-sm">
              <p className="text-sm font-semibold text-[#77867E]">
                Pending Reports
              </p>

              <h3 className="mt-4 text-5xl font-black tracking-tight text-[#B47B1B]">
                {loading ? "—" : pendingReports}
              </h3>

              <p className="mt-4 text-sm leading-6 text-[#89968E]">
                Reports that are submitted or currently in progress.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#F0F2F1] px-3 py-1.5 text-xs font-semibold text-[#63736B]">
                  {loading ? "—" : submitted} Submitted
                </span>
                <span className="rounded-full bg-[#FFF4DB] px-3 py-1.5 text-xs font-semibold text-[#9A6B13]">
                  {loading ? "—" : inProgress} In Progress
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* CATEGORY ANALYTICS */}
        <section className="mb-10 rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#16877B]">
              ISSUE INSIGHTS
            </p>
            <h2 className="mt-2 text-2xl font-black">
              Category-wise Analytics
            </h2>
            <p className="mt-2 text-sm text-[#89968E]">
              Understand which types of civic issues are being reported.
            </p>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-[#89968E]">
              Loading analytics...
            </p>
          ) : categoryData.length === 0 ? (
            <div className="rounded-xl bg-[#F7F9F7] py-12 text-center">
              <p className="text-3xl">📊</p>
              <p className="mt-3 font-bold">No report data yet</p>
              <p className="mt-2 text-sm text-[#89968E]">
                Category analytics will appear when reports are submitted.
              </p>
            </div>
          ) : (
            <>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryData}
                    margin={{
                      top: 10,
                      right: 15,
                      left: -15,
                      bottom: 55,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E8EEE9"
                    />

                    <XAxis
                      dataKey="category"
                      stroke="#84938A"
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                      height={75}
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      stroke="#84938A"
                      allowDecimals={false}
                      tick={{ fontSize: 12 }}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #E2EAE3",
                        borderRadius: "12px",
                        color: "#172A35",
                      }}
                    />

                    <Bar
                      dataKey="count"
                      name="Reports"
                      fill="#16877B"
                      radius={[7, 7, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-7 border-t border-[#E8EEE9] pt-6">
                <h3 className="mb-4 font-bold">
                  Category Breakdown
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  {categoryData.map((item) => (
                    <div
                      key={item.category}
                      className="flex items-center justify-between rounded-xl bg-[#F7F9F7] p-4"
                    >
                      <span className="text-sm font-medium text-[#52635B]">
                        {item.category}
                      </span>

                      <span className="rounded-lg bg-[#E5F2EC] px-3 py-1.5 text-sm font-bold text-[#28766A]">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>

        {/* MONTHLY REPORTING TRENDS */}
        <section className="mb-12 rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#16877B]">
              REPORTING ACTIVITY
            </p>
            <h2 className="mt-2 text-2xl font-black">
              Monthly Reporting Trends
            </h2>
            <p className="mt-2 text-sm text-[#89968E]">
              Track the number of civic issues reported over time.
            </p>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-[#89968E]">
              Loading monthly trends...
            </p>
          ) : monthlyData.length === 0 ? (
            <div className="rounded-xl bg-[#F7F9F7] py-12 text-center">
              <p className="text-3xl">📈</p>
              <p className="mt-3 font-bold">No reporting trends yet</p>
              <p className="mt-2 text-sm text-[#89968E]">
                Monthly activity will appear here as reports come in.
              </p>
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthlyData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: -15,
                    bottom: 10,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E8EEE9"
                  />

                  <XAxis
                    dataKey="month"
                    stroke="#84938A"
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    stroke="#84938A"
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E2EAE3",
                      borderRadius: "12px",
                      color: "#172A35",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="reports"
                    name="Reports"
                    stroke="#16877B"
                    strokeWidth={3}
                    dot={{
                      fill: "#16877B",
                      strokeWidth: 2,
                      r: 5,
                    }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* REPORTED ISSUES */}
        <section>
          <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#16877B]">
                COMMUNITY REPORTS
              </p>

              <h2 className="mt-2 text-3xl font-black tracking-tight">
                Reported Issues
              </h2>

              <p className="mt-2 text-sm text-[#89968E]">
                {isAdmin
                  ? "Administrator controls are enabled."
                  : "Browse civic issues reported in the neighbourhood."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-[#89968E]">
                Filter by category
              </span>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="min-w-[190px] rounded-xl border border-[#DDE6DF] bg-white p-3 text-sm font-medium text-[#344B43] outline-none transition focus:border-[#16877B] focus:ring-2 focus:ring-[#16877B]/10"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* REPORT COUNT */}
          {!loading && (
            <p className="mb-5 text-sm text-[#89968E]">
              Showing{" "}
              <span className="font-bold text-[#344B43]">
                {filteredReports.length}
              </span>{" "}
              {filteredReports.length === 1 ? "report" : "reports"}
            </p>
          )}

          {/* LOADING */}
          {loading ? (
            <div className="rounded-2xl border border-[#E2EAE3] bg-white py-20 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#DDEBE2] border-t-[#16877B]" />
              <p className="mt-5 text-sm font-medium text-[#89968E]">
                Loading reports from database...
              </p>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="rounded-2xl border border-[#E2EAE3] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF3ED] text-3xl">
                📋
              </div>

              <h3 className="mt-5 text-xl font-black">
                No reports found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#89968E]">
                There are no reports in this category yet. Submit a civic
                issue to help build a clearer picture of the neighbourhood.
              </p>

              <a
                href="/report"
                className="mt-6 inline-flex rounded-xl bg-[#123D3A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1B5750]"
              >
                Submit a report ↗
              </a>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">

              {filteredReports.map((report) => (
                <article
                  key={report.id}
                  className="overflow-hidden rounded-2xl border border-[#E2EAE3] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#173C30]/5"
                >

                  {/* REPORT IMAGE */}
                  {imageUrls[report.id] ? (
                    <img
                      src={imageUrls[report.id]}
                      alt={report.title}
                      className="h-56 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-36 w-full items-center justify-center bg-[#EDF3EE]">
                      <span className="text-4xl text-[#9BAFA2]">⌖</span>
                    </div>
                  )}

                  <div className="p-6">

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="rounded-lg bg-[#E7F2EC] px-3 py-1.5 text-xs font-bold text-[#28766A]">
                        {report.category}
                      </span>

                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                          report.status
                        )}`}
                      >
                        {report.status || "Submitted"}
                      </span>
                    </div>

                    <h3 className="mt-5 text-xl font-black leading-snug text-[#243A32]">
                      {report.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#78867E]">
                      {report.description}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-[#EDF0ED] pt-5 text-xs text-[#89968E]">
                      <p className="flex items-start gap-2">
                        <span>📍</span>
                        <span>{report.location}</span>
                      </p>

                      <p className="flex items-center gap-2">
                        <span>📅</span>
                        <span>
                          {report.date
                            ? new Date(report.date).toLocaleDateString("en-IN")
                            : report.created_at
                            ? new Date(report.created_at).toLocaleDateString("en-IN")
                            : "Date unavailable"}
                        </span>
                      </p>
                    </div>

                    <a
                      href={`/report/${report.id}`}
                      className="mt-6 inline-flex items-center text-sm font-bold text-[#16877B] transition hover:gap-2 hover:text-[#123D3A]"
                    >
                      View full report <span className="ml-2">↗</span>
                    </a>

                    {/* ADMIN CONTROLS */}
                    {isAdmin && authChecked && (
                      <div className="mt-6 border-t border-[#EDF0ED] pt-5">
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#82908A]">
                          Update issue status
                        </label>

                        <select
                          value={report.status || "Submitted"}
                          onChange={(e) =>
                            updateStatus(report.id, e.target.value)
                          }
                          className="w-full rounded-xl border border-[#DDE6DF] bg-[#F8FAF8] p-3 text-sm font-semibold text-[#344B43] outline-none transition focus:border-[#16877B]"
                        >
                          <option>Submitted</option>
                          <option>In Progress</option>
                          <option>Resolved</option>
                        </select>
                      </div>
                    )}

                  </div>
                </article>
              ))}

            </div>
          )}
        </section>

        {/* MAP LINK */}
        <section className="mt-14 overflow-hidden rounded-2xl bg-[#123D3A] p-8 text-white sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8BD2B9]">
                EXPLORE YOUR AREA
              </p>

              <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                See reported issues on the map.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#C3D8D0]">
                Explore the locations of reported civic issues across the
                neighbourhood.
              </p>
            </div>

            <a
              href="/map"
              className="inline-flex w-fit shrink-0 rounded-xl bg-[#A7E2C5] px-6 py-4 text-sm font-extrabold text-[#123D3A] transition hover:bg-white"
            >
              Open neighbourhood map ↗
            </a>
          </div>
        </section>

      </div>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-[#E3EAE4] bg-white px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center lg:px-4">
          <div>
            <h3 className="font-black">
              Civic<span className="text-[#16877B]">Lens</span>
            </h3>
            <p className="mt-1 text-xs text-[#89968E]">
              An independent neighbourhood civic platform.
            </p>
          </div>

          <div className="flex gap-6 text-xs font-semibold text-[#718079]">
            <a href="/" className="hover:text-[#16877B]">Home</a>
            <a href="/map" className="hover:text-[#16877B]">Map</a>
            <a href="/report" className="hover:text-[#16877B]">Report</a>
          </div>

          <p className="text-xs text-[#A0AAA4]">
            © 2026 CivicLens
          </p>
        </div>
      </footer>

    </main>
  );
}
