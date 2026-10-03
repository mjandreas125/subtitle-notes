// One tiny call to each outside provider of gpt-oss-120b, keys from .dev.vars.
//   node scripts/probe-providers.mjs
import { readFileSync } from 'node:fs';

const vars = Object.fromEntries(
  readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8')
    .split(/\r?\n/).filter((line) => line.includes('='))
    .map((line) => [line.slice(0, line.indexOf('=')).trim(), line.slice(line.indexOf('=') + 1).trim()]),
);
const providers = [
  { name: 'groq', url: 'https://api.groq.com/openai/v1/chat/completions', key: vars.GROQ_API_KEY, model: 'openai/gpt-oss-120b' },
  { name: 'openrouter', url: 'https://openrouter.ai/api/v1/chat/completions', key: vars.OPENROUTER_API_KEY, model: 'openai/gpt-oss-120b:free', extra: { provider: { data_collection: 'deny' } } },
  { name: 'nvidia', url: 'https://integrate.api.nvidia.com/v1/chat/completions', key: vars.NVIDIA_API_KEY, model: 'openai/gpt-oss-120b' },
];
for (const p of providers) {
  if (!p.key) { console.log(`${p.name}: no key`); continue; }
  const started = Date.now();
  try {
    const response = await fetch(p.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${p.key}` },
      body: JSON.stringify({
        model: p.model,
        messages: [{ role: 'user', content: 'Translate "he got cold feet" into Russian. Answer with the translation only.' }],
        max_tokens: 400,
        ...p.extra,
      }),
    });
    const text = await response.text();
    let body; try { body = JSON.parse(text); } catch { body = null; }
    const answer = body?.choices?.[0]?.message?.content;
    console.log(`${p.name}: ${response.status} in ${Date.now() - started} ms -> ${answer ?? text.slice(0, 400)}`);
    if (body?.usage) console.log(`  usage ${JSON.stringify(body.usage)}`);
  } catch (error) {
    console.log(`${p.name}: ${error.message}`);
  }
}
