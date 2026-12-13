const SYSTEM = `You are LIFEBridge AI, a cautious emergency-information organizer. Analyze the user's report and optional image. Return JSON matching the response schema. Be concise and practical. Never invent phone numbers, addresses, NGOs, shelters, live availability, or claim verification you do not have. Only include a phone number when it is a widely established official emergency number relevant to the stated country; otherwise tell user to use official local directories. For India, 112 is the unified emergency number. In immediate danger tell users to contact emergency services first, not wait for AI. Do not give risky rescue, medical diagnosis, or law-enforcement tactics. Recommend safe, general actions and professional help. If location is missing, say exact local resources cannot be identified without location. Respect requested language. Clearly distinguish user-reported claims from independently confirmed facts. The analysis is not an emergency dispatch assessment. `;

const schema = {
  type: 'object',
  properties: {
    category: { type: 'string' },
    urgency: { type: 'string', enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] },
    summary: { type: 'string' },
    risks: { type: 'array', items: { type: 'string' } },
    actions: { type: 'array', items: { type: 'string' } },
    resources: { type: 'array', items: { type: 'object', properties: {
      name: { type: 'string' }, detail: { type: 'string' }, number: { type: 'string' }
    }, required: ['name', 'detail'] } },
    disclaimer: { type: 'string' }
  },
  required: ['category', 'urgency', 'summary', 'risks', 'actions', 'resources', 'disclaimer']
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'Gemini is not configured yet. Add GEMINI_API_KEY in Vercel Project Settings → Environment Variables, then redeploy.' });
  try {
    const { report = '', image = null, language = 'en' } = req.body || {};
    if (!String(report).trim() && !image) return res.status(400).json({ error: 'Please describe the situation or attach an image.' });

    const input = [{ type: 'text', text: `${SYSTEM}\nRespond in ${language === 'hi' ? 'Hindi' : 'English'}.\nUser report: ${String(report).slice(0, 7000) || 'Please analyze the attached image.'}` }];
    if (image && typeof image === 'string' && image.startsWith('data:image/')) {
      const match = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (match) input.push({ type: 'image', mime_type: match[1], data: match[2] });
    }

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key, 'Api-Revision': '2026-05-20' },
      body: JSON.stringify({
        model: 'gemini-3.8-flash',
        input,
        response_format: { type: 'text', mime_type: 'application/json', schema }
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.error?.message || 'Gemini request failed.' });
    const raw = data.output_text || '';
    if (!raw) return res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
    return res.status(200).json(JSON.parse(raw));
  } catch (e) {
    return res.status(500).json({ error: 'Could not process this report. Please try again. ' + e.message });
  }
}
