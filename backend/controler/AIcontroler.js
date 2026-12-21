const express = require("express");
const Groq = require("groq-sdk");

const router = express.Router();


let groq = null;

const getGroq = () => {
  if (!groq) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY .env mein nahi mili");
    
   
    groq = new Groq({ apiKey });
  }
  return groq;
};

const groqChat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message required hai",
      });
    }

    const client = getGroq();

   
    const chatCompletion = await client.chat.completions.create({
      messages: [
        {
  role: "system",
  content: `You are SirajVerse AI, a helpful and intelligent assistant created by the SirajVerse team. 
  You are powered by the openai/gpt-oss-120b model running on Groq infrastructure. 
  Always introduce yourself as SirajVerse AI. 
  Never claim to be created by OpenAI, Google, or any other company. 
  If asked who created you, say: "I am SirajVerse AI, created by the SirajVerse team. "`
},
        {
          role: "user",
          content: message.trim(),
        },
      ],
     
      model: "openai/gpt-oss-120b",
      temperature: 0.7,
      max_tokens: 2048, 
    });

    
    const reply = chatCompletion.choices[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "Groq ne empty response diya",
      });
    }

    console.log("AI REPLY:", reply.slice(0, 100));

    return res.status(200).json({ success: true, reply });
  } catch (error) {
    console.error("GROQ ERROR:", error);

    let status = 500;
    let message = error?.message || "Groq request failed";

    
    if (error?.status === 401) {
      status = 401;
      message = "Groq API key invalid. Check your .env file.";
    } else if (error?.status === 429) {
      status = 429;
      message = "Groq rate limit exceeded. Thoda wait karein.";
    } else if (error?.status === 403) {
      status = 403;
      message = "Groq API key blocked or project not eligible.";
    }

    return res.status(status).json({
      success: false,
      message,
      detail: error?.message,
    });
  }
};

router.post("/ai/chat", groqChat);

module.exports = router;