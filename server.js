
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const OLLAMA_URL = "https://ollama.com";

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "NEVIX AI" });
});

app.get("/api/models", async (req, res) => {
  const apiKey = process.env.OLLAMA_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "OLLAMA_API_KEY is not configured on the server"
    });
  }

  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`, {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    res.status(502).json({ error: "Could not connect to Ollama" });
  }
});

app.post("/api/chat", async (req, res) => {
  const apiKey = process.env.OLLAMA_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "OLLAMA_API_KEY is not configured on the server"
    });
  }

  const { model, messages } = req.body;

  if (!model || !Array.isArray(messages)) {
    return res.status(400).json({
      error: "Model and messages are required"
    });
  }

  try {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages,
        stream: false
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    res.status(502).json({
      error: "Could not connect to Ollama"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NEVIX AI is running on port ${PORT}`);
});
