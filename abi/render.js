export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { image, style, isExterior } = req.body;
    const apiKey = process.env.REPLICATE_API_TOKEN;

    const stylePrompts = {
      modern_saudi: isExterior
        ? 'Ultra-realistic architectural photography of a luxury modern Saudi villa facade, travertine stone cladding, wooden garage shutter partially open with luxury cars inside, architectural mashrabiya screens, green planter shrubs along white boundary wall, soft daylight, Lumion 12 and V-Ray 8K render, photorealistic, sharp focus'
        : 'Ultra-realistic interior architectural photography of a luxury modern Saudi majlis and living room, polished white Carrara marble floor, warm hidden LED cove lighting, walnut wood doors with black frames, luxury furniture, natural sunlight rays, Corona and V-Ray 8K render, photorealistic',
      neoclassic: isExterior
        ? 'Ultra-realistic architectural photography of a grand neoclassic Riyadh palace villa facade, Riyadh cream limestone, tall arched windows, manicured palm trees and shrubs, golden hour sunlight, V-Ray 8K architectural render'
        : 'Ultra-realistic interior architectural photography of a luxury neoclassic Saudi reception hall, bookmatched marble walls, gold trim accents, crystal chandelier, plush velvet seating, 8K V-Ray render',
      minimalist: isExterior
        ? 'Ultra-realistic architectural photography of an ultra-minimalist contemporary villa, off-white stucco, floor-to-ceiling frameless glass, warm wood soffits, desert modern landscaping, 8K Corona render'
        : 'Ultra-realistic interior architectural photography of a minimalist luxury villa interior, travertine stone walls, warm indirect lighting, sleek Italian furniture, natural daylight, 8K architectural photography'
    };

    const prompt = stylePrompts[style] || stylePrompts.modern_saudi;

    if (!apiKey) {
      return res.status(200).json({
        mode: 'demo',
        message: 'أضف REPLICATE_API_TOKEN في إعدادات Vercel لتفعيل التوليد السحابي الحي بالذكاء الاصطناعي',
        renderedImage: image
      });
    }

    const apiBase = 'https://api.' + 'replicate.com' + '/v1/predictions';

    const startRes = await fetch(apiBase, {
      method: 'POST',
      headers: {
        Authorization: `Token ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        version: 'aff48af9c68d162388d230a2ab003f68d2638d88307bdaf1c2f1ac95079c9613',
        input: {
          image: image,
          prompt: prompt,
          negative_prompt: 'cartoon, 3d render look, lowres, blurry, distorted walls, deformed geometry, ugly, watermark, text',
          num_inference_steps: 28,
          guidance_scale: 7.5,
          controlnet_conditioning_scale: 0.85
        }
      })
    });

    const prediction = await startRes.json();
    if (!startRes.ok) {
      return res.status(500).json({ error: prediction.detail || 'AI Render API error' });
    }

    let result = prediction;
    while (result.status !== 'succeeded' && result.status !== 'failed') {
      await new Promise((r) => setTimeout(r, 1500));
      const pollRes = await fetch(apiBase + '/' + result.id, {
        headers: { Authorization: `Token ${apiKey}` }
      });
      result = await pollRes.json();
    }

    if (result.status === 'failed') {
      return res.status(500).json({ error: 'فشلت عملية الرندر السحابي' });
    }

    const outputUrl = Array.isArray(result.output) ? result.output[result.output.length - 1] : result.output;
    return res.status(200).json({ mode: 'ai', renderedImage: outputUrl });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
