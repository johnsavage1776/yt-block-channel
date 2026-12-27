let blocked = [];
let channel = null;

function hide() {
  for (const card of document.querySelectorAll("ytd-rich-item-renderer")) {
    const match = blocked.some(n => card.textContent.includes(n));
    if (match) { card.style.display = "none"; card.dataset.ytbc = "1"; }
    else if (card.dataset.ytbc) { card.style.display = ""; delete card.dataset.ytbc; }
  }
}

browser.storage.local.get("blocked").then(r => { blocked = r.blocked || []; hide(); });
browser.storage.onChanged.addListener(c => { if (c.blocked) { blocked = c.blocked.newValue || []; hide(); } });

let pending = false;
new MutationObserver(() => {
  if (pending) return;
  pending = true;
  setTimeout(() => { pending = false; hide(); }, 200);
}).observe(document.body, { childList: true, subtree: true });

function channelName(card) {
  const selectors = [
    "ytd-channel-name #text",
    'yt-content-metadata-view-model a[href^="/@"]',
    'yt-content-metadata-view-model a[href^="/channel/"]',
    "yt-content-metadata-view-model span"
  ];
  for (const s of selectors) {
    const t = card.querySelector(s)?.textContent.trim();
    if (t && !/\b(views|watching|ago)\b/i.test(t)) return t;
  }
  return null;
}

function toast(text) {
  const el = document.createElement("div");
  el.textContent = text;
  el.style.cssText = "position:fixed;bottom:24px;left:24px;z-index:99999;background:#222;color:#fff;padding:12px 16px;border-radius:8px;font-size:14px";
  document.body.append(el);
  setTimeout(() => el.remove(), 5000);
}

function addItem(tries = 0) {
  const menu = [...document.querySelectorAll("ytd-popup-container tp-yt-iron-dropdown")]
    .find(d => d.offsetParent !== null || d.getClientRects().length);
  const list = menu?.querySelector("yt-list-view-model, ytd-menu-popup-renderer tp-yt-paper-listbox");
  if (!list) { if (tries < 20) setTimeout(() => addItem(tries + 1), 100); return; }

  const name = channel;
  const item = document.createElement("div");
  item.id = "ytbc-item";
  item.textContent = "🚫  Block channel";
  item.setAttribute("role", "menuitem");
  item.tabIndex = 0;
  item.style.cssText = "padding:10px 16px;cursor:pointer;font-size:14px;font-family:Roboto,sans-serif;color:var(--yt-spec-text-primary,#0f0f0f);white-space:nowrap";
  const run = async () => {
    document.body.click();
    const res = await browser.runtime.sendMessage({ type: "block", name });
    toast(res.ok ? `Blocked "${name}" and saved to GitHub` : `Hidden here, but not synced: ${res.error}`);
  };
  item.addEventListener("click", run);
  item.addEventListener("keydown", e => { if (e.key === "Enter") run(); });
  list.prepend(item);
}

document.addEventListener("click", e => {
  const button = e.target.closest?.("button");
  const card = button?.closest("ytd-rich-item-renderer");
  if (!card) {
    if (button) document.getElementById("ytbc-item")?.remove();
    return;
  }
  const isMenu = button.closest('ytd-menu-renderer, [class*="MenuButton"], [class*="menu-button"]') ||
    button.getAttribute("aria-label") === "More actions";
  if (!isMenu) return;
  document.getElementById("ytbc-item")?.remove();
  channel = channelName(card);
  if (channel) setTimeout(addItem, 50);
}, true);
