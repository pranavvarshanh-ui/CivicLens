
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function ReportDetailsPage() {
  const params = useParams();
  const reportId = params.id;

  const [report, setReport] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [history, setHistory] = useState([]);
  const [verificationCount, setVerificationCount] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [hasConfirmed, setHasConfirmed] = useState(false);

  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");

  useEffect(() => {
    if (!reportId) return;

    async function initialisePage() {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) {
        console.error("Session error:", sessionError);
      }

      let user = sessionData?.session?.user ?? null;

      if (!user) {
        const { data: anonymousData, error: anonymousError } =
          await supabase.auth.signInAnonymously();

        if (anonymousError) {
          console.error("Anonymous sign-in error:", anonymousError);
          setVerificationMessage(
            "Your confirmation identity could not be created. Please refresh and try again."
          );
        } else {
          user = anonymousData?.user ?? anonymousData?.session?.user ?? null;
        }
      }

      if (user) {
        setCurrentUserId(user.id);
      }

      await fetchReport(user?.id ?? null);
    }

    initialisePage();
  }, [reportId]);

  async function fetchReport(userId = null) {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .eq("id", reportId)
      .single();

    if (error) {
      console.error("Report fetch error:", error);
      setMessage("Unable to find this report.");
      setLoading(false);
      return;
    }

    setReport(data);

    // FETCH STATUS HISTORY
    const { data: historyData, error: historyError } = await supabase
      .from("report_status_history")
      .select("*")
      .eq("report_id", reportId)
      .order("changed_at", { ascending: true });

    if (historyError) {
      console.error("History fetch error:", historyError);
    } else {
      setHistory(historyData || []);
    }

    // FETCH COMMUNITY CONFIRMATION COUNT
    const { count, error: verificationError } = await supabase
      .from("report_verifications")
      .select("*", { count: "exact", head: true })
      .eq("report_id", reportId);

    if (verificationError) {
      console.error("Verification count error:", verificationError);
    } else {
      setVerificationCount(count || 0);
    }

    // CHECK WHETHER THIS USER HAS ALREADY CONFIRMED THIS REPORT
    if (userId) {
      const { data: ownConfirmation, error: ownConfirmationError } =
        await supabase
          .from("report_verifications")
          .select("id")
          .eq("report_id", reportId)
          .eq("user_id", userId)
          .maybeSingle();

      if (ownConfirmationError) {
        console.error("Own confirmation check error:", ownConfirmationError);
      } else {
        setHasConfirmed(Boolean(ownConfirmation));
      }
    }

    // FETCH REPORT IMAGE
    if (data.image) {
      const { data: imageData, error: imageError } =
        await supabase.storage
          .from("report-images")
          .createSignedUrl(data.image, 3600);

      if (imageError) {
        console.error("Image error:", imageError);
        setImageUrl("");
      } else {
        setImageUrl(imageData.signedUrl);
      }
    } else {
      setImageUrl("");
    }

    setLoading(false);
  }

  // COMMUNITY CONFIRMATION
  async function confirmIssue() {
    if (verifying || hasConfirmed) return;

    setVerifying(true);
    setVerificationMessage("");

    try {
      let userId = currentUserId;

      if (!userId) {
        const { data: anonymousData, error: anonymousError } =
          await supabase.auth.signInAnonymously();

        if (anonymousError) {
          console.error("Anonymous sign-in error:", anonymousError);
          setVerificationMessage(
            "Unable to create your confirmation identity. Please try again."
          );
          return;
        }

        const user =
          anonymousData?.user ?? anonymousData?.session?.user ?? null;

        userId = user?.id ?? null;
        setCurrentUserId(userId);
      }

      if (!userId) {
        setVerificationMessage(
          "Unable to identify this browser. Please refresh and try again."
        );
        return;
      }

      const { error } = await supabase
        .from("report_verifications")
        .insert({
          report_id: reportId,
          user_id: userId,
        });

      if (error) {
        console.error("Verification error:", error);

        if (error.code === "23505") {
          setHasConfirmed(true);
          setVerificationMessage("You've already confirmed this issue.");
        } else {
          setVerificationMessage(
            "Unable to submit confirmation. Please try again."
          );
        }

        return;
      }

      setHasConfirmed(true);
      setVerificationCount((previous) => previous + 1);
      setVerificationMessage(
        "Thank you! Your confirmation has been recorded."
      );
    } finally {
      setVerifying(false);
    }
  }

  // STATUS STYLING
  function getStatusStyle(status) {
    if (status === "Resolved") {
      return "border-[#C8E8D3] bg-[#E4F4EA] text-[#28784F]";
    }

    if (status === "In Progress") {
      return "border-[#F1DFB6] bg-[#FFF4DB] text-[#9A6B13]";
    }

    return "border-[#DCE3E4] bg-[#EDF0F1] text-[#596A70]";
  }

  function formatDate(date) {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  // LOADING STATE
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F8F6] text-[#172A35]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DDEBE2] border-t-[#16877B]" />
          <p className="mt-5 text-sm font-medium text-[#89968E]">
            Loading report details...
          </p>
        </div>
      </main>
    );
  }

  // REPORT NOT FOUND
  if (!report) {
    return (
      <main className="min-h-screen bg-[#F7F8F6] px-6 py-12 text-[#172A35]">
        <div className="mx-auto max-w-3xl">
          <a
            href="/dashboard"
            className="font-semibold text-[#16877B] hover:underline"
          >
            ← Back to Dashboard
          </a>

          <div className="mt-12 rounded-2xl border border-[#E2EAE3] bg-white p-10 shadow-sm">
            <div className="text-4xl">📋</div>

            <h1 className="mt-5 text-3xl font-black">
              Report not found
            </h1>

            <p className="mt-3 text-sm text-[#89968E]">
              {message}
            </p>

            <a
              href="/dashboard"
              className="mt-7 inline-flex rounded-xl bg-[#123D3A] px-6 py-3 text-sm font-bold text-white hover:bg-[#1B5750]"
            >
              Return to Dashboard
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F8F6] text-[#172A35]">

      {/* NAVIGATION */}
      <nav className="border-b border-[#E3EAE4] bg-white">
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

          <div className="flex items-center gap-5 text-sm font-semibold text-[#65756D]">
            <a href="/" className="transition hover:text-[#16877B]">
              Home
            </a>

            <a href="/dashboard" className="transition hover:text-[#16877B]">
              Dashboard
            </a>

            <a href="/map" className="transition hover:text-[#16877B]">
              Map
            </a>
          </div>

        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-10">

        {/* BREADCRUMB */}
        <a
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#16877B] transition hover:text-[#123D3A]"
        >
          ← Back to Dashboard
        </a>

        {/* PAGE HEADER */}
        <div className="mb-8 mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#16877B]">
            CIVICLENS / REPORT DETAILS
          </p>

          <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="max-w-3xl">
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                {report.title}
              </h1>

              <p className="mt-3 text-sm text-[#89968E]">
                Reported on{" "}
                {new Date(
                  report.created_at || report.date
                ).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <span
              className={`w-fit rounded-full border px-4 py-2 text-sm font-bold ${getStatusStyle(
                report.status
              )}`}
            >
              {report.status || "Submitted"}
            </span>
          </div>
        </div>

        {/* REPORT IMAGE */}
        {imageUrl ? (
          <div className="mb-8 overflow-hidden rounded-2xl border border-[#E2EAE3] bg-white shadow-sm">
            <img
              src={imageUrl}
              alt={report.title}
              className="max-h-[480px] w-full object-cover"
            />
          </div>
        ) : (
          <div className="mb-8 flex h-48 items-center justify-center rounded-2xl border border-[#E2EAE3] bg-white">
            <div className="text-center">
              <span className="text-4xl text-[#A4B5A9]">⌖</span>
              <p className="mt-3 text-sm text-[#89968E]">
                No photograph was uploaded for this report.
              </p>
            </div>
          </div>
        )}

        {/* MAIN CONTENT GRID */}
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">

          {/* LEFT COLUMN */}
          <div className="space-y-8">

            {/* DESCRIPTION */}
            <section className="rounded-2xl border border-[#E2EAE3] bg-white p-7 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#16877B]">
                ISSUE INFORMATION
              </p>

              <h2 className="mt-3 text-xl font-black">
                Issue Description
              </h2>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[#65756D]">
                {report.description}
              </p>
            </section>

            {/* STATUS HISTORY */}
            <section className="rounded-2xl border border-[#E2EAE3] bg-white p-7 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#16877B]">
                PROGRESS TRACKING
              </p>

              <h2 className="mt-3 text-xl font-black">
                Status History
              </h2>

              <p className="mt-2 text-sm text-[#89968E]">
                Follow the recorded status changes for this report.
              </p>

              {history.length === 0 ? (
                <p className="mt-7 rounded-xl bg-[#F7F9F7] p-5 text-sm text-[#89968E]">
                  No status history available yet.
                </p>
              ) : (
                <div className="mt-8 space-y-6">
                  {history.map((item, index) => (
                    <div key={item.id} className="flex gap-4">

                      <div className="flex flex-col items-center">
                        <div
                          className={`mt-1 h-3 w-3 rounded-full ${
                            index === history.length - 1
                              ? "bg-[#16877B] ring-4 ring-[#E2F2E9]"
                              : "bg-[#A7C5B1]"
                          }`}
                        />

                        {index !== history.length - 1 && (
                          <div className="mt-2 w-px flex-1 bg-[#DCE8DF]" />
                        )}
                      </div>

                      <div className="pb-2">
                        <p className="font-bold text-[#344B43]">
                          {item.old_status
                            ? `${item.old_status} → ${item.new_status}`
                            : `Report submitted: ${item.new_status}`}
                        </p>

                        <p className="mt-2 text-xs text-[#89968E]">
                          {formatDate(item.changed_at)}
                        </p>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* COMMUNITY CONFIRMATION */}
            <section className="rounded-2xl border border-[#E2EAE3] bg-white p-7 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#16877B]">
                COMMUNITY PARTICIPATION
              </p>

              <h2 className="mt-3 text-xl font-black">
                Community Confirmations
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#89968E]">
                Have you personally observed this issue? You can add a
                confirmation to help indicate community awareness.
              </p>

              <div className="mt-6 flex flex-col gap-5 rounded-xl bg-[#F5F8F5] p-5 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E4F2E9]">
                  <span className="text-3xl font-black text-[#28766A]">
                    {verificationCount}
                  </span>
                </div>

                <div>
                  <p className="font-bold text-[#344B43]">
                    Confirmations received
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#89968E]">
                    Total confirmations recorded for this report.
                  </p>
                </div>
              </div>

              <button
                onClick={confirmIssue}
                disabled={verifying || hasConfirmed}
                className="mt-6 rounded-xl bg-[#123D3A] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1B5750] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying
                  ? "Submitting..."
                  : hasConfirmed
                    ? "Already confirmed"
                    : "I can confirm this issue"}
              </button>

              {verificationMessage && (
                <p className="mt-4 rounded-xl bg-[#F0F7F3] p-4 text-sm font-medium text-[#28766A]">
                  {verificationMessage}
                </p>
              )}

              <p className="mt-4 text-xs leading-5 text-[#A0AAA4]">
                You can confirm each report once from this browser. This uses
                an anonymous browser identity and does not verify a person's
                real-world identity.
              </p>
            </section>

          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="space-y-5">

            {/* REPORT INFORMATION */}
            <section className="rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-black">
                Report Information
              </h2>

              <div className="mt-6 space-y-6">

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#99A49D]">
                    Category
                  </p>

                  <p className="mt-2 text-sm font-bold text-[#344B43]">
                    {report.category}
                  </p>
                </div>

                <div className="border-t border-[#EDF0ED] pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#99A49D]">
                    Reported Location
                  </p>

                  <p className="mt-2 text-sm font-bold leading-6 text-[#344B43]">
                    📍 {report.location}
                  </p>
                </div>

                <div className="border-t border-[#EDF0ED] pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#99A49D]">
                    Date Reported
                  </p>

                  <p className="mt-2 text-sm font-bold text-[#344B43]">
                    {new Date(
                      report.created_at || report.date
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="border-t border-[#EDF0ED] pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#99A49D]">
                    Current Status
                  </p>

                  <span
                    className={`mt-3 inline-flex rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                      report.status
                    )}`}
                  >
                    {report.status || "Submitted"}
                  </span>
                </div>

              </div>
            </section>

            {/* GPS COORDINATES */}
            {report.latitude != null && report.longitude != null && (
              <section className="rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3ED] text-xl">
                    📍
                  </span>

                  <h2 className="font-black">
                    GPS Coordinates
                  </h2>
                </div>

                <div className="mt-5 space-y-3">
                  <div>
                    <p className="text-xs text-[#99A49D]">
                      Latitude
                    </p>

                    <p className="mt-1 break-all text-sm font-semibold text-[#344B43]">
                      {report.latitude}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#99A49D]">
                      Longitude
                    </p>

                    <p className="mt-1 break-all text-sm font-semibold text-[#344B43]">
                      {report.longitude}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* MAP CTA */}
            <section className="rounded-2xl bg-[#123D3A] p-6 text-white">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl">
                ⌖
              </div>

              <h2 className="mt-5 text-lg font-black">
                Explore the map
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#C3D8D0]">
                Explore reported civic issues and their locations on the
                neighbourhood map.
              </p>

              <a
                href="/map"
                className="mt-6 inline-flex rounded-xl bg-[#A7E2C5] px-5 py-3 text-sm font-extrabold text-[#123D3A] transition hover:bg-white"
              >
                View Issues on Map ↗
              </a>
            </section>

          </aside>
        </div>

        {/* BOTTOM NAVIGATION */}
        <div className="mt-12 flex flex-wrap gap-4 border-t border-[#E2EAE3] pt-8">
          <a
            href="/dashboard"
            className="rounded-xl border border-[#DDE6DF] bg-white px-5 py-3 text-sm font-bold text-[#526A60] transition hover:bg-[#F0F7F3]"
          >
            ← Back to Dashboard
          </a>

          <a
            href="/report"
            className="rounded-xl bg-[#123D3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1B5750]"
          >
            Report Another Issue ↗
          </a>
        </div>

      </div>

      {/* FOOTER */}
      <footer className="mt-12 border-t border-[#E3EAE4] bg-white px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center lg:px-4">
          <div>
            <h3 className="font-black">
              Civic<span className="text-[#16877B]">Lens</span>
            </h3>

            <p className="mt-1 text-xs text-[#89968E]">
              An independent neighbourhood civic platform.
            </p>
          </div>

          <p className="text-xs text-[#A0AAA4]">
            © 2026 CivicLens
          </p>
        </div>
      </footer>

    </main>
  );
}
