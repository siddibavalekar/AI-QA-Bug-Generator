import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// ----------------------
// Helper: List Models
// ----------------------
async function listModels() {
  try {
    const res = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/models`,
      {
        headers: {
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
      }
    );
    return res.data;
  } catch (err) {
    console.error("Error listing models:", err.response?.data || err.message);
    return null;
  }
}

// ----------------------
// Generate Bug Ticket
// ----------------------
app.post("/generate-bug", async (req, res) => {
  const issue = req.body.issue || "";

  const prompt = `
Create a structured bug ticket:

Title:
Description:
Steps to Reproduce:
Expected Result:
Actual Result:
Severity:
Priority:

Issue:
${issue}
  `;

  try {
    // OPTIONAL: List models so you can verify available ones
    const modelsData = await listModels();
    console.log("Available models:", modelsData?.models?.length);

    // Try using one of the valid models from the list
    const modelName = "gemini-2.5-flash"; // choose a model that supports generateContent

    const aiResponse = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
      {
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
      }
    );

    const text =
      aiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response from AI";

    res.json({ ticket: text });
  } catch (error) {
    console.error("AI generation FAILED:", error.response?.data || error.message);
    res.status(500).json({ error: "AI generation failed", details: error.message });
  }
});

// ----------------------
// Start Server
// ----------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});