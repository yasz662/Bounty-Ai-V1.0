// api/chat.js
// Serverless function (Vercel) — proxy aman ke OpenRouter.
// API key TIDAK pernah dikirim ke browser, hanya dipakai di server ini.
// Mendukung pesan multimodal (teks + gambar base64) sesuai format OpenRouter.

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb' // perlu lebih besar karena gambar dikirim sebagai base64
    }
  }
};

export default async function handler(req, res) {
  // Hanya izinkan POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Gunakan POST.' });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'OPENROUTER_API_KEY belum diatur di Environment Variables Vercel. Lihat README untuk cara setting.'
    });
  }

  try {
    const { messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Field "messages" wajib diisi (array of {role, content}).' });
    }

    // Model default: gratis & cepat. Bisa diganti lewat env var MODEL_NAME jika mau.
    const model = process.env.MODEL_NAME || 'openrouter/free';

    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        // Header berikut disarankan OpenRouter, isi sesuai domain kamu setelah deploy
        'HTTP-Referer': process.env.SITE_URL || 'https://bounty-ai.vercel.app',
        'X-Title': 'Bounty AI'
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: 'Kamu adalah Bounty AI, asisten AI yang ramah, jelas, dan membantu. Dibuat oleh YaszDev. Jawab dalam bahasa yang sama dengan pertanyaan pengguna. Kamu bisa menerima gambar dan file teks yang dilampirkan pengguna — jika ada gambar, jelaskan isinya dengan detail; jika ada isi file yang disisipkan dalam pesan, gunakan isi itu untuk menjawab.'
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 2048
      })
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data?.error?.message || 'Terjadi kesalahan saat memanggil OpenRouter.'
      });
    }

    const reply = data?.choices?.[0]?.message?.content || '(Tidak ada respon dari model)';

    return res.status(200).json({ reply, model });
  } catch (err) {
    console.error('Chat API error:', err);
    return res.status(500).json({ error: 'Terjadi kesalahan server: ' + err.message });
  }
}
