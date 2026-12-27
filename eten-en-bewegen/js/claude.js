/* Optioneel: screenshots lezen en recepten zoeken via de Claude API, met een eigen sleutel van de gebruiker. */
const SLEUTEL = 'eten-en-bewegen:sleutel';
const lees = () => {
  try {
    return localStorage.getItem(SLEUTEL);
  } catch {
    return null;
  }
};
export const heeftSleutel = () => !!lees();
export const zetSleutel = v => (v ? localStorage.setItem(SLEUTEL, v) : localStorage.removeItem(SLEUTEL));

const base64 = blob =>
  new Promise((ok, fout) => {
    const r = new FileReader();
    r.onload = () => ok(r.result.split(',')[1]);
    r.onerror = () => fout(r.error);
    r.readAsDataURL(blob);
  });
const fout = code => Object.assign(new Error(code), { code });

export async function vraagClaude(prompt, { images = [], webSearch = false } = {}) {
  const { default: Anthropic } = await import('../vendor/anthropic.js');
  const client = new Anthropic({ apiKey: lees(), dangerouslyAllowBrowser: true });
  const content = await Promise.all(images.map(async b => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: await base64(b) } })));
  const messages = [{ role: 'user', content: [...content, { type: 'text', text: prompt }] }];
  try {
    for (let i = 0; i < 4; i++) {
      const r = await client.beta.messages
        .stream({
          model: 'claude-opus-5-6',
          max_tokens: 16000,
          output_config: { effort: 'medium' },
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          ...(webSearch ? { tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 5 }] } : {}),
          messages,
        })
        .finalMessage();
      if (r.stop_reason === 'pause_turn') {
        messages.push({ role: 'assistant', content: r.content });
        continue;
      }
      if (r.stop_reason !== 'end_turn') throw fout(r.stop_reason);
      return {
        text: r.content
          .filter(b => b.type === 'text')
          .map(b => b.text)
          .join(''),
      };
    }
    throw fout('pause_turn');
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) throw fout('not_granted');
    if (e instanceof Anthropic.RateLimitError) throw fout('rate_limited');
    throw e;
  }
}

/* Haalt het JSON-object uit een antwoord, ook als er tekst omheen staat. */
export function leesJson(tekst) {
  for (let i = tekst.indexOf('{'); i >= 0; i = tekst.indexOf('{', i + 1)) {
    try {
      return JSON.parse(tekst.slice(i, tekst.lastIndexOf('}') + 1));
    } catch {}
  }
  throw fout('geen_json');
}
vraagClaude.json = async (prompt, opties) => leesJson((await vraagClaude(prompt, opties)).text);
