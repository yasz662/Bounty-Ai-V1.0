// api/deploy.js
// Menerima file zip (base64) + Vercel token milik USER SENDIRI,
// lalu memanggil Vercel REST API untuk membuat deployment baru
// di akun Vercel milik user tersebut. Token TIDAK disimpan di server,
// hanya dipakai sekali untuk request ini.

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb'
    }
  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Gunakan POST.' });
  }

  try {
    const { vercelToken, projectName, files } = req.body || {};

    if (!vercelToken) {
      return res.status(400).json({ error: 'Vercel Token wajib diisi. Ambil dari vercel.com/account/tokens.' });
    }
    if (!projectName || !/^[a-z0-9-]+$/.test(projectName)) {
      return res.status(400).json({ error: 'Nama project tidak valid. Gunakan huruf kecil, angka, dan tanda "-" saja.' });
    }
    if (!Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ error: 'Tidak ada file yang diterima dari zip.' });
    }

    // Step 1: upload tiap file ke Vercel "files" endpoint untuk mendapat SHA
    const fileRefs = [];
    for (const f of files) {
      const uploadRes = await fetch('https://api.vercel.com/v2/files', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${vercelToken}`,
          'Content-Type': 'application/octet-stream',
          'x-vercel-digest': f.sha
        },
        body: Buffer.from(f.content, 'base64')
      });

      if (!uploadRes.ok && uploadRes.status !== 409) {
        const errData = await uploadRes.json().catch(()=>({}));
        return res.status(uploadRes.status).json({
          error: `Gagal upload file "${f.file}": ${errData?.error?.message || uploadRes.statusText}`
        });
      }

      fileRefs.push({ file: f.file, sha: f.sha, size: f.size });
    }

    // Step 2: buat deployment dari file-file yang sudah diupload
    const deployRes = await fetch('https://api.vercel.com/v13/deployments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vercelToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: projectName,
        files: fileRefs,
        target: 'production',
        projectSettings: {
          framework: null
        }
      })
    });

    const deployData = await deployRes.json();

    if (!deployRes.ok) {
      return res.status(deployRes.status).json({
        error: deployData?.error?.message || 'Gagal membuat deployment di Vercel.'
      });
    }

    return res.status(200).json({
      success: true,
      url: `https://${deployData.url}`,
      id: deployData.id,
      readyState: deployData.readyState
    });

  } catch (err) {
    console.error('Deploy API error:', err);
    return res.status(500).json({ error: 'Terjadi kesalahan server: ' + err.message });
  }
}
