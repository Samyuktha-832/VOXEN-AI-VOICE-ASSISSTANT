// controllers/chatController.js
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const getChatResponse = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const response = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are VOXEN, an intelligent space exploration assistant." },
        { role: "user", content: message }
      ],
    });

    // In the new OpenAI package, response object structure may differ:
    const reply = response.choices?.[0]?.message?.content || "No response";

    res.json({ reply });
  } catch (err) {
    console.error("OpenAI API error:", err);
    res.status(500).json({ error: "Failed to get chat response" });
  }
};
