import OpenAI from "openai";

// Retry helper for rate-limited requests
async function retryWithBackoff(fn: Function, retries = 3, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      if (err.status === 429 && i < retries - 1) {
        console.warn(`⚠️ Rate limit hit. Retrying in ${delay}ms...`);
        await new Promise((res) => setTimeout(res, delay));
        delay *= 2; // exponential backoff
      } else throw err;
    }
  }
}

export async function POST(req: Request) {
  try {
    const { emails } = await req.json();
    const openaiKey = req.headers.get("x-openai-key");

    if (!emails?.length) {
      console.error("No emails provided");
      return Response.json({ error: "No emails to classify" }, { status: 400 });
    }

    if (!openaiKey) {
      return Response.json({ error: "OpenAI key not provided" }, { status: 400 });
    }

    console.log(`🧠 Classifying ${emails.length} emails...`);

    const openai = new OpenAI({ apiKey: openaiKey });

    const prompt = `
Classify each of the following emails into one of these categories:
- Work
- Personal
- Spam
- Promotional

Return results as JSON like:
[{"email": "content...", "category": "Work"}]

Emails:
${emails.join("\n\n")}
`;

    const completion = await retryWithBackoff(async () => {
      return await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      });
    });

    const output = completion.choices[0]?.message?.content?.trim();
    if (!output) throw new Error("Empty classification result");

    console.log("✅ Classification completed.");
    return Response.json({ result: JSON.parse(output) });

  } catch (error: any) {
    console.error("❌ Error in /api/classify:", error.message || error);
    return Response.json(
      {
        error:
          error.status === 429
            ? "Rate limit exceeded. Please check your OpenAI plan or try again later."
            : error.message || "Internal server error",
      },
      { status: error.status === 429 ? 429 : 500 }
    );
  }
}
