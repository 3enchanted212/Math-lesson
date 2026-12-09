// Сервер-посредник: ключ хранится ТОЛЬКО в переменной окружения ANTHROPIC_API_KEY
const MAX_PROMPT = 800, hits = new Map();
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });

export default async (req) => {
  if (req.method !== 'POST') return json({ text: '' }, 405);
  const ip = req.headers.get('x-nf-client-connection-ip') || 'unknown', now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 10) return json({ text: '' }, 429); // не более 10 запросов в минуту с одного адреса
  hits.set(ip, recent.concat(now));

  let body; try { body = await req.json(); } catch { return json({ text: '' }, 400); }
  const prompt = String(body.prompt || '').slice(0, MAX_PROMPT);
  const key = Netlify.env.get('ANTHROPIC_API_KEY');
  if (!prompt || !key) return json({ text: '' }, prompt ? 500 : 400);

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: Netlify.env.get('ANTHROPIC_MODEL') || 'claude-haiku-5-5',
        max_tokens: 500,
        system: 'Ты помощник учителя математики в 7 классе. Тема: взаимное расположение графиков линейных функций (пересекаются при k₁≠k₂, параллельны при k₁=k₂ и b₁≠b₂, совпадают при k₁=k₂ и b₁=b₂). Отвечай по-русски, коротко и просто. На посторонние темы не отвечай.',
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!r.ok) return json({ text: '' }, 502);
    const d = await r.json();
    return json({ text: d.content?.[0]?.text || '' });
  } catch { return json({ text: '' }, 502); }
};

export const config = { path: '/api/ai' };
