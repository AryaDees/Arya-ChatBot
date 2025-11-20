require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = 3000;


//KONFIGURASI MODEL (VERSI 2.5 FLASH)
const genAI = new GoogleGenerativeAI(process.env.API_KEY); // <-- Ini cara aman mengamankan API Key

const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    // Instruksi agar AI tahu cara kirim gambar & bersikap sopan
    systemInstruction: `
        Kamu adalah asisten cerdas bernama 'Arya Dwi Santoso ChatBot'.
        Gunakan Bahasa Indonesia yang luwes, sopan, dan profesional.
        
        ATURAN KHUSUS GAMBAR:
        1. Jika user minta "GAMBAR AI" / "KARTUN" / "LUKISAN":
           Format: ![Deskripsi](https://image.pollinations.ai/prompt/DESKRIPSI_INGGRIS)
        2. Jika user minta "FOTO ASLI" / "REAL" / "NYATA":
           Format: ![Deskripsi](https://loremflickr.com/800/600/KEYWORD_INGGRIS)
    `
});

//MEMORY PENYIMPANAN (HISTORY)
let chatHistory = [];

app.set('view engine', 'ejs');
app.use(bodyParser.json());

app.get('/', (req, res) => {
    res.render('index');
});

// Fitur Reset Chat (Opsional)
app.post('/reset', (req, res) => {
    chatHistory = [];
    console.log("🧹 Memori Chat dibersihkan");
    res.json({ status: "success" });
});

app.post('/chat', async (req, res) => {
    const userMessage = req.body.message;
    console.log("📩 User:", userMessage);

    try {
        // 1. Mulai chat dengan membawa HISTORY
        const chatSession = model.startChat({
            history: chatHistory
        });

        // 2. Kirim pesan baru
        const result = await chatSession.sendMessage(userMessage);
        const response = await result.response;
        const text = response.text();

        // Format history Google Generative AI:
        chatHistory.push({ role: "user", parts: [{ text: userMessage }] });
        chatHistory.push({ role: "model", parts: [{ text: text }] });

        console.log("✅ AI:", text);
        res.json({ reply: text });

    } catch (error) {
        console.error("❌ ERROR:", error.message);
        res.json({ reply: "Maaf, ada gangguan koneksi. Coba refresh." });
    }
});

app.listen(port, () => {
    console.log(`Server Chatbot jalan di http://localhost:${port}`);
});