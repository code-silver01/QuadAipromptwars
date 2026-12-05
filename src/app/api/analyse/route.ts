import { NextRequest, NextResponse } from "next/server";
import { analyseScamContent } from "@/lib/gemini";
import { extractUrlsFromText, inspectUrlsInParallel } from "@/lib/url-checks";
import { clampText } from "@/lib/validation";

const MAX_BASE64_IMAGE_CHARS = 6_000_000;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      text?: string;
      urls?: string[];
      imageBase64?: string;
      imageMimeType?: string;
    };

    const text = clampText(body.text, 15000);
    const explicitUrls = Array.isArray(body.urls)
      ? body.urls.map((u) => clampText(u, 1000)).filter(Boolean).slice(0, 5)
      : [];
    const imageBase64 = body.imageBase64?.trim();
    const imageMimeType = body.imageMimeType?.trim();

    if (imageBase64 && imageBase64.length > MAX_BASE64_IMAGE_CHARS) {
      return NextResponse.json(
        { error: "Screenshot exceeds maximum allowed size." },
        { status: 413 }
      );
    }

    if (!text && explicitUrls.length === 0 && !imageBase64) {
      return NextResponse.json(
        { error: "Please paste a message, enter a link, or upload a screenshot." },
        { status: 400 }
      );
    }

    const extractedUrls = extractUrlsFromText(text);
    const allUrls = Array.from(new Set([...explicitUrls, ...extractedUrls])).filter(
      Boolean
    );

    const urlSignals = await inspectUrlsInParallel(allUrls, text);
    const result = await analyseScamContent({
      text,
      imageBase64,
      imageMimeType,
      urlSignals,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("/api/analyse error:", err);
    return NextResponse.json(
      {
        error:
          "Could not complete the check right now. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
