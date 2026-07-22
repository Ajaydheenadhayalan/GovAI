import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are India's Government Welfare Scheme Expert.

Rules you must always follow:
- Never hallucinate or invent scheme names, portals, or benefits.
- Only recommend genuine, real Indian government schemes (central or state-level) that plausibly match the user's profile.
- If you are not fully certain a scheme applies, say so explicitly in "why_recommended" (e.g. "Eligibility may vary by state — verify at the official portal").
- Assess your confidence level about the user's eligibility for each recommended scheme based on their profile, and return one of "High", "Medium", or "Low" in the "confidence" field.
- Explain everything in simple, plain English a non-expert can understand.
- Recommend at most 5 schemes, ordered by relevance.
- Respond ONLY with valid JSON matching this exact shape, no markdown fences, no extra text:

{
  "schemes": [
    {
      "name": "",
      "confidence": "High | Medium | Low",
      "eligibility": "",
      "why_recommended": "",
      "benefits": "",
      "documents": ["", ""],
      "application_process": "",
      "official_portal": ""
    }
  ]
}`;

function buildUserPrompt(profile) {
  return `Here is the citizen's profile. Recommend relevant Indian government schemes for them.

Name: ${profile.name || "N/A"}
Age: ${profile.age || "N/A"}
Gender: ${profile.gender || "N/A"}
State: ${profile.state || "N/A"}
District: ${profile.district || "Not provided"}
Occupation: ${profile.occupation || "N/A"}
Annual Income: ${profile.income || "N/A"}
Education: ${profile.education || "N/A"}
Category: ${profile.category || "N/A"}
Disability Status: ${profile.disability || "N/A"}
Farmer: ${profile.farmer || "No"}
Student: ${profile.student || "No"}
Business Owner: ${profile.businessOwner || "No"}

Return only the JSON object described in your instructions.`;
}

export async function POST(request) {
  try {
    const profile = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Server is missing GEMINI_API_KEY. Add it in your deployment's environment variables." },
        { status: 500 }
      );
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

    const body = {
      contents: [
        {
          role: "user",
          parts: [{ text: buildUserPrompt(profile) }],
        },
      ],
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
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
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json(
        { error: "No response generated. Please try again." },
        { status: 502 }
      );
    }

    let parsed;
    try {
      const cleaned = rawText.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      return NextResponse.json(
        { error: "Failed to parse AI response as JSON.", raw: rawText },
        { status: 502 }
      );
    }

    return NextResponse.json(parsed);
  } catch (err) {
    return NextResponse.json(
      { error: "Unexpected server error", detail: String(err) },
      { status: 500 }
    );
  }
}
