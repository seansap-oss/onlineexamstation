import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Please upload a PDF or text file." }, { status: 400 });
    }

    const name = file.name.toLowerCase();
    const buffer = await file.arrayBuffer();

    if (name.endsWith(".pdf")) {
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      const { totalPages, text } = await extractText(pdf, { mergePages: true });
      const cleaned = (Array.isArray(text) ? text.join("\n") : String(text || ""))
        .replace(/\s+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      if (!cleaned) {
        return NextResponse.json(
          { error: "This PDF appears to be scanned images with no selectable text." },
          { status: 422 }
        );
      }

      return NextResponse.json({
        fileName: file.name,
        pages: totalPages,
        charCount: cleaned.length,
        text: cleaned.slice(0, 24000),
      });
    }

    // Fallback for .txt / .md / .csv
    const rawText = new TextDecoder("utf-8").decode(buffer).trim();
    if (!rawText) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }

    return NextResponse.json({
      fileName: file.name,
      pages: 1,
      charCount: rawText.length,
      text: rawText.slice(0, 24000),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to extract text from file." },
      { status: 500 }
    );
  }
}
