export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL;

  if (!apiKey || !model) {
    return res.status(500).json({ error: "Environment variables belum lengkap." });
  }

  try {
    const { prompt } = req.body || {};
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Masukan tidak boleh kosong." });
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://uas-mahdi.vercel.app",
        "X-Title": "UAS Mahdi - Asisten Resep & Pemorsian",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "Kamu adalah asisten resep dan pemorsian bahan makanan yang ringkas, praktis, dan terstruktur. Jawab dalam bahasa Indonesia dengan format: (1) Ide Menu, (2) Perkiraan Porsi & Bahan, (3) Langkah Singkat, (4) Catatan Kebersihan/Suhu.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Gagal memanggil OpenRouter.",
      });
    }

    const reply = data?.choices?.[0]?.message?.content || "Tidak ada respons.";
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Terjadi kesalahan server." });
  }
}