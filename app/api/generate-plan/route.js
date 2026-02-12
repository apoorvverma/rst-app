import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {
  try {
    const { name, topic, level } = await request.json();

    if (!name || !topic || !level) {
      return Response.json(
        { error: "Missing required fields: name, topic, level" },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are an expert curriculum designer. Create a 4-lesson learning plan for a student named ${name} who is a ${level} learner wanting to learn ${topic}.

Each lesson should build on the previous one and be appropriate for the student's ${level} skill level.

Return ONLY valid JSON (no markdown, no code fences, no extra text). The JSON must be an array of exactly 4 objects with these keys:
- "id": number (1 through 4)
- "title": string (concise lesson title)
- "description": string (2-3 sentences describing what will be covered)
- "objectives": array of exactly 3 strings (specific learning objectives for this lesson)

Example format:
[
  {
    "id": 1,
    "title": "Introduction to ...",
    "description": "In this lesson...",
    "objectives": ["Understand ...", "Learn ...", "Practice ..."]
  }
]`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Try to extract JSON from the response
    let plan;
    try {
      // Remove markdown code fences if present
      const cleaned = text.replace(/```(?:json)?\n?/g, "").trim();
      plan = JSON.parse(cleaned);
    } catch {
      // Try to find JSON array in the response
      const match = text.match(/\[[\s\S]*\]/);
      if (match) {
        plan = JSON.parse(match[0]);
      } else {
        throw new Error("Could not parse plan from AI response");
      }
    }

    // Validate the structure
    if (!Array.isArray(plan) || plan.length !== 4) {
      throw new Error("Invalid plan structure: expected array of 4 lessons");
    }

    for (const lesson of plan) {
      if (!lesson.id || !lesson.title || !lesson.description || !lesson.objectives) {
        throw new Error("Invalid lesson structure: missing required fields");
      }
    }

    return Response.json(plan);
  } catch (error) {
    console.error("Error generating plan:", error);
    return Response.json(
      { error: error.message || "Failed to generate learning plan" },
      { status: 500 }
    );
  }
}
