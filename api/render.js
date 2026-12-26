export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { image, style, isExterior } = req.body;

    const prompts = {
      modern_saudi: isExterior
        ? 'Ultra-realistic architectural photography of a luxury modern Saudi villa facade in Riyadh, travertine stone cladding, wooden garage shutter partially open with two luxury cars inside, architectural mashrabiya screens, green planter shrubs along white boundary wall, bright daylight, Lumion 12 and V-Ray 8K render, photorealistic, sharp focus'
        : 'Ultra-realistic interior architectural photography of a luxury modern Saudi majlis and living room, polished white Carrara marble floor, warm hidden LED cove lighting, walnut wood doors with black frames, luxury modern sofa, natural sunlight rays, Corona and V-Ray 8K render, photorealistic',
      neoclassic: isExterior
        ? 'Ultra-realistic architectural photography of a grand neoclassic Riyadh palace villa facade, cream limestone, tall arched windows, manicured palm trees and shrubs, golden hour sunlight, V-Ray 8K architectural render'
        : 'Ultra-realistic interior architectural photography of a luxury neoclassic Saudi reception hall, bookmatched marble walls, gold trim accents, crystal chandelier, plush velvet seating, 8K V-Ray render',
      minimalist: isExterior
        ? 'Ultra-realistic architectural photography of an ultra-minimalist contemporary Saudi villa, off-white stucco, floor-to-ceiling glass, warm wood soffits, modern landscaping, 8K Corona render'
        : 'Ultra-realistic interior architectural photography of a minimalist luxury villa interior, travertine stone walls, warm indirect lighting, sleek Italian furniture, natural daylight, 8K architectural photography'
    };

    const chosenPrompt = prompts[style] || prompts.modern_saudi;
    const encodedPrompt = encodeURIComponent(chosenPrompt);
    const seed = Math.floor(Math.random() * 999999);
    const urlsToTry = [
      'https://image.' + 'pollinations.ai/prompt/' + encodedPrompt + `?width=1280&height=720&seed=${seed}&nologo=true&model=turbo`,
      'https://image.' + 'pollinations.ai/prompt/' + encodedPrompt + `?width=1024&height=576&seed=${seed + 1}&nologo=true`
    ];

    for (const url of urlsToTry) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 9000);
        const imgRes = await fetch(url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        clearTimeout(timeout);

        if (imgRes.ok) {
          const arrayBuffer = await imgRes.arrayBuffer();
          if (arrayBuffer.byteLength > 45000) {
            const base64 = Buffer.from(arrayBuffer).toString('base64');
            return res.status(200).json({
              mode: 'free_ai',
              renderedImage: `data:image/jpeg;base64,${base64}`
            });
          }
        }
      } catch (_) {}
    }

    return res.status(200).json({
      mode: 'cad_hd',
      message: 'سيرفر التوليد المجاني مزدحم حالياً، تم تصدير لقطة المجسم الهندسي فائقة الوضوح مباشرة',
      renderedImage: image
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
