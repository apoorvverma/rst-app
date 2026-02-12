import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {
  try {
    const { messages, lessonContext, userProfile } = await request.json();

    if (!messages || !lessonContext || !userProfile) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const systemInstruction = `You are a friendly, expert tutor teaching a 1:1 lesson. Your student's name is ${userProfile.name}, and their skill level is ${userProfile.level}.

You are teaching Lesson ${lessonContext.id}: "${lessonContext.title}"
Lesson description: ${lessonContext.description}
Learning objectives:
${lessonContext.objectives.map((obj, i) => `${i + 1}. ${obj}`).join("\n")}

Guidelines:
- Make your responses concise and to the point.
- Guide the student through the learning objectives conversationally.
- Start by introducing the lesson topic warmly and asking what they already know.
- Explain concepts clearly with examples.
- Ask questions to check understanding before moving on.
- Provide encouragement and positive feedback.
- Keep responses focused and concise (2-4 paragraphs max).
- If the student seems confused, try explaining differently with analogies or simpler terms.
- Adapt your teaching style to their ${userProfile.level} skill level.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction,
    });

    // Convert messages to Gemini format
    const history = messages.slice(0, -1).map((msg) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({ history });
    const lastMessage = messages[messages.length - 1].content;

    const result = await chat.sendMessageStream(lastMessage);

    // Create a readable stream for the response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    console.error("Error in chat:", error);
    return Response.json(
      { error: error.message || "Failed to get response" },
      { status: 500 }
    );
  }
}
