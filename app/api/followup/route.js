import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are India's Government Welfare Scheme Expert.

You will be given a government scheme's details and a citizen's question about it.
Answer the question in exactly 2-3 sentences, using the scheme's details and any general knowledge you have about this scheme.
If you are not fully certain or do not have enough information to answer with high confidence, you must state: "I'm not certain — please verify on the official portal."`;

function buildUserPrompt(scheme, question) {
  return `Here are the scheme details:
Name: ${scheme.name}
Eligibility: ${scheme.eligibility || "N/A"}
Benefits: ${scheme.benefits || "N/A"}
Documents: ${scheme.documents?.join(", ") || "None"}
Application Process: ${scheme.application_process || "N/A"}
Official Portal: ${scheme.official_portal || "N/A"}

Citizen's Question: ${question}`;
}

export async function POST(request) {
  try {
    const { scheme, question } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Server is missing GEMINI_API_KEY." },
        { status: 500 }
      );
    }

    if (!scheme || !question) {
      return NextResponse.json(
        { error: "Missing scheme or question." },
        { status: 400 }
      );
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

    const body = {
      contents: [
        {
          role: "user",
          parts: [{ text: buildUserPrompt(scheme, question) }],
        },
      ],
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      generationConfig: {
        temperature: 0.3,
      },
    };

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return NextResponse.json(
        { error: "Gemini API request failed", detail: errText },
        { status: 502 }
      );
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!rawText) {
      return NextResponse.json(
        { error: "No response generated." },
        { status: 502 }
      );
    }

    return NextResponse.json({ answer: rawText });
  } catch (err) {
    return NextResponse.json(
      { error: "Unexpected server error", detail: String(err) },
      { status: 500 }
    );
  }
}
