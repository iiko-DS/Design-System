// Комментарии ДС — версия для Deno Deploy (*.deno.dev проходит в корпоративной сети).
// Хранилище — встроенный Deno KV, отдельно ничего настраивать не нужно.
//
// Разворот (без CLI):
//   1) dash.deno.com → New Playground (вход через GitHub)
//   2) вставить этот файл целиком → Deploy
//   3) полученный адрес https://<имя>.deno.dev вписать в comments/config.json → { "api": "https://<имя>.deno.dev" }
//
// Локальная проверка: deno run --allow-net --unstable-kv deno.ts
//
// API совпадает с локальным сервером и Worker:
//   GET    /comments[?page=]   → { comments: [...] }
//   POST   /comments           → { page, comment } — создать/обновить по id
//   DELETE /comments?id=…      → удалить
const kv = await Deno.openKv();
const PORT = Number(Deno.env.get('PORT') || 8788);

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
  'cache-control': 'no-store'
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...CORS }
  });
}

async function allComments(): Promise<any[]> {
  const out: any[] = [];
  for await (const entry of kv.list({ prefix: ['comments'] })) {
    if (entry.value) out.push(entry.value);
  }
  return out;
}

async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (url.pathname !== '/comments') return json({ error: 'not found' }, 404);

  if (req.method === 'GET') {
    const list = await allComments();
    const page = url.searchParams.get('page');
    return json({ comments: page ? list.filter((c) => c.page === page) : list });
  }

  if (req.method === 'POST') {
    let data: any;
    try { data = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
    const comment = data?.comment;
    if (!comment || !comment.id) return json({ error: 'no comment' }, 400);
    comment.page = data.page || comment.page || '';
    await kv.set(['comments', comment.id], comment);
    return json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const id = url.searchParams.get('id');
    if (id) await kv.delete(['comments', id]);
    return json({ ok: true });
  }

  return json({ error: 'method not allowed' }, 405);
}

Deno.serve({ port: PORT }, handler);
