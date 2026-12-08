// camera-app/api/upload.js
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const key = process.env.IMGBB_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "IMGBB_API_KEY not configured" });
  }

  try {
    const { image } = req.body || {};
    if (!image || typeof image !== "string") {
      return res.status(400).json({ error: "Missing image" });
    }

    const base64 = image.includes(",") ? image.split(",")[1] : image;

    const form = new FormData();
    form.append("key", key);
    form.append("image", base64);

    const up = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: form,
    });
    const json = await up.json();

    if (!json.success) {
      return res.status(502).json({ error: json?.error?.message || "ImgBB error" });
    }

    return res.status(200).json({ url: json.data.url });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
