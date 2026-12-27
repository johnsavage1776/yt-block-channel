const lineFor = name =>
  `youtube.com##ytd-rich-item-renderer:has-text("${name.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;

const toB64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));

const PREFIX = 'youtube.com##ytd-rich-item-renderer:has-text("';
const nameFrom = l => l.startsWith(PREFIX) && l.endsWith('")') ? l.slice(PREFIX.length, -2).replace(/\\(["\\])/g, "$1") : null;

async function sync(remove) {
  const { token, repo, path = "youtube-blocklist.txt", blocked = [] } = await browser.storage.local.get();
  if (!token || !repo) throw new Error("Open the extension's options and add your GitHub details.");
  const url = `https://api.github.com/repos/${repo}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" };

  const get = await fetch(url, { headers, cache: "no-store" });
  if (!get.ok && get.status !== 404) throw new Error(`GitHub read failed (${get.status})`);
  const file = get.ok ? await get.json() : null;
  let text = file ? fromB64(file.content) : "! Title: My blocked YouTube channels\n! Expires: 12 hours\n";

  let lines = text.split(/\r?\n/);
  const before = lines.length;
  if (remove) lines = lines.filter(l => l !== lineFor(remove));
  const removed = lines.length < before;
  if (removed) text = lines.join("\n");

  const have = new Set(lines);
  const missing = blocked.map(lineFor).filter(l => !have.has(l));
  const names = () => [...new Set([...blocked, ...text.split(/\r?\n/).map(nameFrom).filter(Boolean)])];
  if (!missing.length && !removed) return names();
  if (missing.length) text = text.replace(/\n*$/, "\n") + missing.join("\n") + "\n";

  const put = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({ message: "Update blocklist", content: toB64(text), sha: file?.sha })
  });
  if (!put.ok) throw new Error(`GitHub write failed (${put.status})`);
  return names();
}

let queue = Promise.resolve();

browser.runtime.onMessage.addListener(msg => {
  const job = queue.then(async () => {
    if (msg.type === "block") {
      const { blocked = [] } = await browser.storage.local.get("blocked");
      if (!blocked.includes(msg.name)) await browser.storage.local.set({ blocked: [...blocked, msg.name] });
    }
    if (msg.type === "unblock") {
      const { blocked = [] } = await browser.storage.local.get("blocked");
      await browser.storage.local.set({ blocked: blocked.filter(n => n !== msg.name) });
    }
    const names = await sync(msg.type === "unblock" ? msg.name : undefined);
    await browser.storage.local.set({ blocked: names });
    return { ok: true, names };
  }).catch(e => ({ ok: false, error: e.message }));
  queue = job;
  return job;
});
