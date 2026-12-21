
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request) {
  let uploadedImagePath = null;

  try {
    // Check server environment variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

    if (!supabaseUrl || !serviceKey || !turnstileSecret) {
      console.error("Required server environment variable is missing.");

      return NextResponse.json(
        { success: false, message: "Server configuration error." },
        { status: 500 }
      );
    }

    // Read submitted form data
    const formData = await request.formData();

    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const location = String(formData.get("location") || "").trim();
    const latitudeValue = String(formData.get("latitude") || "").trim();
    const longitudeValue = String(formData.get("longitude") || "").trim();
    const token = String(formData.get("token") || "");
    const image = formData.get("image");

    // Validate required fields
    if (!title || !description || !category || !location || !token) {
      return NextResponse.json(
        { success: false, message: "Please complete all required fields and verification." },
        { status: 400 }
      );
    }

    if (title.length > 150 || description.length > 5000 || location.length > 300) {
      return NextResponse.json(
        { success: false, message: "One or more fields are too long." },
        { status: 400 }
      );
    }

    // Validate coordinates if supplied
    const latitude = latitudeValue ? Number(latitudeValue) : null;
    const longitude = longitudeValue ? Number(longitudeValue) : null;

    if (
      (latitudeValue && !Number.isFinite(latitude)) ||
      (longitudeValue && !Number.isFinite(longitude)) ||
      (latitude !== null && (latitude < -90 || latitude > 90)) ||
      (longitude !== null && (longitude < -180 || longitude > 180))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid location coordinates." },
        { status: 400 }
      );
    }

    // Verify Cloudflare Turnstile token on the server
    const verificationData = new FormData();
    verificationData.append("secret", turnstileSecret);
    verificationData.append("response", token);

    const turnstileResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: verificationData,
        cache: "no-store",
      }
    );

    const turnstileResult = await turnstileResponse.json();

    const requestHostname = new URL(request.url).hostname;

    if (
      !turnstileResult.success ||
      turnstileResult.hostname !== requestHostname
    ) {
      return NextResponse.json(
        { success: false, message: "Cloudflare verification failed. Please try again." },
        { status: 403 }
      );
    }

    // Create a server-only Supabase client
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Upload image if one was selected
    if (image && typeof image !== "string" && image.size > 0) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(image.type)) {
        return NextResponse.json(
          { success: false, message: "Only JPG, PNG and WebP images are allowed." },
          { status: 400 }
        );
      }

      if (image.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { success: false, message: "Image must be 5 MB or smaller." },
          { status: 400 }
        );
      }

      const extensionByType = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      };

      const fileName = `${crypto.randomUUID()}.${extensionByType[image.type]}`;

      const { error: uploadError } = await supabase.storage
        .from("report-images")
        .upload(fileName, new Uint8Array(await image.arrayBuffer()), {
          contentType: image.type,
          upsert: false,
        });

      if (uploadError) {
        console.error("Image upload error:", uploadError);

        return NextResponse.json(
          { success: false, message: "Image upload failed. Please try again." },
          { status: 500 }
        );
      }

      uploadedImagePath = fileName;
    }

    // Insert report using the server-only key
    const { data: report, error: insertError } = await supabase
      .from("reports")
      .insert({
        title,
        description,
        category,
        location,
        latitude,
        longitude,
        image: uploadedImagePath,
        status: "Submitted",
      })
      .select("id")
      .single();

    if (insertError) {
      console.error("Report insertion error:", insertError);

      // Remove uploaded image if report insertion failed
      if (uploadedImagePath) {
        await supabase.storage
          .from("report-images")
          .remove([uploadedImagePath]);
      }

      return NextResponse.json(
        { success: false, message: "Report could not be saved. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Report submitted successfully!",
      reportId: report.id,
    });
  } catch (error) {
    console.error("Submission endpoint error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
