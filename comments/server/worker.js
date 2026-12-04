// Комментарии ДС — версия для Cloudflare Workers (бесплатный план, без карты).
// Хранилище — KV-пространство с биндингом DS_COMMENTS.
//
// Разворот (5 команд, нужен ваш аккаунт Cloudflare):
//   npx wrangler@latest login
//   npx wrangler@latest kv namespace create DS_COMMENTS      → выдаст id
//   (вписать id в wrangler.toml → kv_namespaces)
//   npx wrangler@latest deploy                                → выдаст https://ds-comments.<ваш-домен>.workers.dev
// Затем этот адрес вписать в components-web/../comments/config.json → { "api": "https://…" }
//
// API тот же, что у локального сервера:
//   GET    /comments[?page=]   → { comments: [...] }
//   POST   /comments           → { page, comment } — создать/обновить по id
//   DELETE /comments?id=…      → удалить
// Комментарии ДС — Cloudflare Worker + D1.
// Хранилище — D1 (SQLite): чтение сразу видит запись, в отличие от KV.
// Таблица: comments(id TEXT PRIMARY KEY, page TEXT, payload TEXT)
const ensureTable = (env) => {
  if (!env.__tableReady) {
    env.__tableReady = env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS comments (id TEXT PRIMARY KEY, page TEXT NOT NULL DEFAULT '', payload TEXT NOT NULL)"
    ).run().catch(() => { env.__tableReady = null; });
  }
  return env.__tableReady;
};

function corsHeaders() {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
    'cache-control': 'no-store'
  };
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...corsHeaders() }
  });
}

async function allComments(env, page) {
  const sql = page
    ? "SELECT payload FROM comments WHERE page = ?"
    : "SELECT payload FROM comments";
  const stmt = page ? env.DB.prepare(sql).bind(page) : env.DB.prepare(sql);
  const { results } = await stmt.all();
  const out = [];
  (results || []).forEach((r) => {
    try { out.push(JSON.parse(r.payload)); } catch (e) {}
  });
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders() });
    if (url.pathname !== '/comments') return json({ error: 'not found' }, 404);

    if (request.method === 'GET') {
      await ensureTable(env);
      const list = await allComments(env, url.searchParams.get('page'));
      return json({ comments: list });
    }

    if (request.method === 'POST') {
      let data;
      try { data = await request.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
      const comment = data && data.comment;
      if (!comment || !comment.id) return json({ error: 'no comment' }, 400);
      comment.page = data.page || comment.page || '';
      await ensureTable(env);
      await env.DB.prepare(
        "INSERT INTO comments (id, page, payload) VALUES (?, ?, ?) " +
        "ON CONFLICT(id) DO UPDATE SET page = excluded.page, payload = excluded.payload"
      ).bind(comment.id, comment.page, JSON.stringify(comment)).run();
      return json({ ok: true });
    }

    if (request.method === 'DELETE') {
      const id = url.searchParams.get('id');
      if (id) {
        await ensureTable(env);
        await env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(id).run();
      }
      return json({ ok: true });
    }

    return json({ error: 'method not allowed' }, 405);
  }
};
