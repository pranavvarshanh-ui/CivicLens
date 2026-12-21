
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Turnstile } from "@marsidev/react-turnstile";

const LocationPicker = dynamic(
  () => import("./LocationPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] items-center justify-center rounded-xl bg-[#F0F7F2] text-sm text-[#28766A]">
        Loading map...
      </div>
    ),
  }
);

export default function ReportPage() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Pothole");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [image, setImage] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);

  const [turnstileToken, setTurnstileToken] = useState(null);
  const [turnstileKey, setTurnstileKey] = useState(0);

  function showMessage(text, type = "info") {
    setMessage(text);
    setMessageType(type);
  }

  function handleMapSelect(position) {
    setLatitude(position.lat.toString());
    setLongitude(position.lng.toString());

    showMessage(
      "Location selected on the map successfully!",
      "success"
    );
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      showMessage(
        "Your browser does not support location access.",
        "error"
      );
      return;
    }

    setGettingLocation(true);
    showMessage("Getting your current location...", "info");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toString());
        setLongitude(position.coords.longitude.toString());
        setGettingLocation(false);

        showMessage(
          "Your current location has been captured!",
          "success"
        );
      },
      () => {
        setGettingLocation(false);
        showMessage(
          "Unable to access location. You can choose it manually on the map.",
          "error"
        );
      }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !location.trim()) {
      showMessage("Please fill in all required fields.", "error");
      return;
    }

    if (
      image &&
      !["image/jpeg", "image/png", "image/webp"].includes(image.type)
    ) {
      showMessage("Please select a valid image.", "error");
      return;
    }

    if (image && image.size > 5 * 1024 * 1024) {
      showMessage(
        "Please select an image smaller than 5 MB.",
        "error"
      );
      return;
    }

    if (!turnstileToken) {
      showMessage(
        "Please complete the security verification.",
        "error"
      );
      return;
    }

    setSubmitting(true);
    showMessage("Verifying and submitting your report...", "info");

    const tokenToSubmit = turnstileToken;

    setTurnstileToken(null);
    setTurnstileKey((previous) => previous + 1);

    try {
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("category", category);
      formData.append("description", description.trim());
      formData.append("location", location.trim());
      formData.append("latitude", latitude);
      formData.append("longitude", longitude);
      formData.append("token", tokenToSubmit);

      if (image) {
        formData.append("image", image);
      }

      const response = await fetch("/api/submit-report", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Report submission failed."
        );
      }

      showMessage(
        "Your report has been submitted successfully!",
        "success"
      );

      setTitle("");
      setCategory("Pothole");
      setDescription("");
      setLocation("");
      setLatitude("");
      setLongitude("");
      setImage(null);
      setShowMapPicker(false);

      const fileInput = document.getElementById("report-image");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      console.error("Submission error:", error);
      showMessage(
        "Submission failed: " + error.message,
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-[#DDE6DF] bg-[#FAFBF9] px-4 py-3.5 text-sm text-[#243A32] outline-none transition placeholder:text-[#A0AAA4] focus:border-[#16877B] focus:bg-white focus:ring-4 focus:ring-[#16877B]/10";

  const labelStyle =
    "mb-2.5 block text-sm font-bold text-[#344B43]";

  const selectedPosition =
    latitude && longitude
      ? [Number(latitude), Number(longitude)]
      : null;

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
            <a href="/" className="transition hover:text-[#16877B]">Home</a>
            <a href="/dashboard" className="transition hover:text-[#16877B]">Dashboard</a>
            <a href="/map" className="transition hover:text-[#16877B]">Map</a>
          </div>
        </div>
      </nav>

      {/* PAGE CONTENT */}
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#16877B]">
            CIVICLENS / COMMUNITY REPORTING
          </p>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Report a civic issue.
          </h1>

          <p className="mt-4 text-base leading-7 text-[#75827C]">
            Spotted something that needs attention in your neighbourhood?
            Share the details with the community and help build a clearer
            picture of local civic issues.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">

          {/* REPORT FORM */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm sm:p-9"
          >
            <div className="mb-8 border-b border-[#EDF0ED] pb-6">
              <h2 className="text-xl font-black">Issue details</h2>
              <p className="mt-2 text-sm text-[#89968E]">
                Fields marked with * are required.
              </p>
            </div>

            {/* TITLE */}
            <div className="mb-7">
              <label className={labelStyle}>Issue Title *</label>
              <input
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Example: Large pothole near main road"
                className={inputStyle}
              />
              <p className="mt-2 text-right text-xs text-[#A0AAA4]">
                {title.length}/120
              </p>
            </div>

            {/* CATEGORY */}
            <div className="mb-7">
              <label className={labelStyle}>Issue Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputStyle}
              >
                <option>Pothole</option>
                <option>Garbage Accumulation</option>
                <option>Water Leakage</option>
                <option>Broken Streetlight</option>
                <option>Drainage Problem</option>
                <option>Damaged Public Infrastructure</option>
                <option>Other</option>
              </select>
            </div>

            {/* DESCRIPTION */}
            <div className="mb-7">
              <label className={labelStyle}>Description *</label>
              <textarea
                required
                maxLength={1500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, how serious the issue is, and any other useful details..."
                rows={6}
                className={`${inputStyle} resize-y`}
              />
              <p className="mt-2 text-right text-xs text-[#A0AAA4]">
                {description.length}/1500
              </p>
            </div>

            {/* LOCATION */}
            <div className="mb-7">
              <label className={labelStyle}>Issue Location *</label>

              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Example: Anna Nagar, near Tower Park"
                className={inputStyle}
              />

              <p className="mt-2 text-xs leading-5 text-[#99A49D]">
                Enter a nearby road, landmark or address so others can
                understand where the issue is.
              </p>

              {/* MANUAL MAP PICKER */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowMapPicker(!showMapPicker)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CFE3D6] bg-[#F0F7F2] px-4 py-3 text-sm font-bold text-[#28766A] transition hover:bg-[#E5F2E9]"
                >
                  📍
                  {showMapPicker
                    ? "Close Map"
                    : "Choose Location on Map"}
                </button>

                {showMapPicker && (
                  <div className="mt-4">
                    <LocationPicker
                      selectedPosition={selectedPosition}
                      onSelect={handleMapSelect}
                    />
                  </div>
                )}
              </div>

              {/* GPS OPTION */}
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={gettingLocation}
                className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#DDE6DF] bg-white px-4 py-3 text-sm font-bold text-[#65756D] transition hover:bg-[#F7F8F6] disabled:opacity-50"
              >
                🧭
                {gettingLocation
                  ? "Getting location..."
                  : "Use My Current Location"}
              </button>

              {latitude && longitude && (
                <div className="mt-4 rounded-xl border border-[#CBE6D5] bg-[#EDF7F0] p-4">
                  <p className="text-sm font-bold text-[#28784F]">
                    ✓ Coordinates selected
                  </p>

                  <p className="mt-2 break-all text-xs text-[#668573]">
                    Latitude: {latitude}
                  </p>

                  <p className="mt-1 break-all text-xs text-[#668573]">
                    Longitude: {longitude}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setLatitude("");
                      setLongitude("");
                    }}
                    className="mt-3 text-xs font-bold text-[#B45C4F] hover:underline"
                  >
                    Clear selected coordinates
                  </button>
                </div>
              )}

              <p className="mt-3 text-xs leading-5 text-[#99A49D]">
                You do not need to share your live location. You can
                select a point manually on the map instead.
              </p>
            </div>

            {/* IMAGE UPLOAD */}
            <div className="mb-8">
              <label className={labelStyle}>
                Add a Photograph
                <span className="ml-2 font-normal text-[#99A49D]">
                  (Optional)
                </span>
              </label>

              <label
                htmlFor="report-image"
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CFE0D4] bg-[#F8FAF8] px-6 py-10 text-center transition hover:border-[#16877B] hover:bg-[#F0F7F2]"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F2EA] text-2xl">
                  📷
                </div>

                <p className="mt-4 font-bold text-[#344B43]">
                  Click to upload an image
                </p>

                <p className="mt-2 text-xs text-[#89968E]">
                  JPG, PNG or WebP · Maximum 5 MB
                </p>

                <span className="mt-5 rounded-lg bg-[#123D3A] px-5 py-2.5 text-xs font-bold text-white">
                  Choose Image
                </span>
              </label>

              <input
                id="report-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setImage(e.target.files[0] || null)}
                className="hidden"
              />

              {image && (
                <div className="mt-4 flex flex-col gap-4 rounded-xl border border-[#E2EAE3] bg-[#FAFBF9] p-4 sm:flex-row sm:items-center">
                  <img
                    src={URL.createObjectURL(image)}
                    alt="Selected report"
                    className="h-24 w-24 rounded-xl object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="break-all text-sm font-bold text-[#344B43]">
                      {image.name}
                    </p>

                    <p className="mt-1 text-xs text-[#89968E]">
                      {(image.size / (1024 * 1024)).toFixed(2)} MB
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setImage(null);
                        const input = document.getElementById("report-image");
                        if (input) input.value = "";
                      }}
                      className="mt-2 text-xs font-bold text-[#B45C4F] hover:underline"
                    >
                      Remove image
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* CLOUDFLARE */}
            <div className="mb-7 rounded-xl border border-[#E2EAE3] bg-[#FAFBF9] p-4">
              <label className={labelStyle}>Security Verification</label>

              <p className="mb-3 text-xs text-[#89968E]">
                Complete this check before submitting your report.
              </p>

              <Turnstile
                key={turnstileKey}
                siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                onSuccess={(token) => setTurnstileToken(token)}
                onExpire={() => setTurnstileToken(null)}
                onError={() => {
                  setTurnstileToken(null);
                  setTurnstileKey((previous) => previous + 1);
                }}
              />
            </div>

            {/* MESSAGE */}
            {message && (
              <div
                className={`mb-6 rounded-xl border p-4 text-sm font-medium ${
                  messageType === "success"
                    ? "border-[#CBE6D5] bg-[#EDF7F0] text-[#28784F]"
                    : messageType === "error"
                    ? "border-[#F0D4D0] bg-[#FFF1EF] text-[#A34F43]"
                    : "border-[#DCE8E2] bg-[#F0F7F3] text-[#28766A]"
                }`}
              >
                {message}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#123D3A] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#123D3A]/10 transition hover:-translate-y-0.5 hover:bg-[#1B5750] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Submitting your report...
                </>
              ) : (
                <>
                  Submit Report <span>↗</span>
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-[#99A49D]">
              Please provide accurate information. Your report will be
              visible on the CivicLens community dashboard.
            </p>
          </form>

          {/* SIDE INFORMATION */}
          <aside className="space-y-5">
            <div className="rounded-2xl bg-[#123D3A] p-7 text-white">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl">
                ⌖
              </div>

              <h3 className="mt-5 text-xl font-black">
                Every report matters.
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#C3D8D0]">
                Small observations can help reveal larger neighbourhood
                problems. Reporting an issue helps make local conditions
                more visible.
              </p>

              <div className="mt-6 border-t border-white/15 pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8BD2B9]">
                  CIVICLENS
                </p>

                <p className="mt-2 text-sm text-[#C3D8D0]">
                  An independent community reporting platform.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2EAE3] bg-white p-7 shadow-sm">
              <h3 className="text-lg font-black">Helpful reporting tips</h3>

              <div className="mt-6 space-y-5">
                <div className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3ED] text-lg">
                    📍
                  </span>

                  <div>
                    <p className="text-sm font-bold text-[#344B43]">
                      Be specific
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#89968E]">
                      Mention a nearby landmark or road name.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3ED] text-lg">
                    📷
                  </span>

                  <div>
                    <p className="text-sm font-bold text-[#344B43]">
                      Add a photograph
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#89968E]">
                      A clear image can help others understand the issue.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3ED] text-lg">
                    ✍️
                  </span>

                  <div>
                    <p className="text-sm font-bold text-[#344B43]">
                      Explain clearly
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#89968E]">
                      Include useful details without exaggerating.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2EAE3] bg-white p-6 shadow-sm">
              <p className="text-sm font-bold text-[#344B43]">
                Want to explore existing issues?
              </p>

              <p className="mt-2 text-xs leading-5 text-[#89968E]">
                Browse reports and see their current status.
              </p>

              <a
                href="/dashboard"
                className="mt-4 inline-flex text-sm font-bold text-[#16877B] hover:underline"
              >
                Explore Dashboard ↗
              </a>
            </div>
          </aside>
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

          <p className="text-xs text-[#A0AAA4]">© 2026 CivicLens</p>
        </div>
      </footer>
    </main>
  );
}
