const $ = id => document.getElementById(id);
browser.storage.local.get().then(s => ["repo", "path", "token"].forEach(k => $(k).value = s[k] || ""));
$("save").onclick = async () => {
  await browser.storage.local.set({
    repo: $("repo").value.trim(),
    path: $("path").value.trim() || "youtube-blocklist.txt",
    token: $("token").value.trim()
  });
  send({ type: "sync" }, "Saved and synced.");
};

async function send(msg, done) {
  $("status").textContent = "Syncing…";
  const res = await browser.runtime.sendMessage(msg);
  $("status").textContent = res.ok ? done : res.error;
  if (res.ok) render(res.names);
}

function render(names) {
  $("list").replaceChildren(...names.map(name => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.style.marginLeft = "8px";
    button.onclick = () => send({ type: "unblock", name }, `Unblocked "${name}".`);
    li.append(name, button);
    return li;
  }));
}

browser.storage.local.get().then(s => {
  render(s.blocked || []);
  if (s.token && s.repo) send({ type: "sync" }, "");
});
