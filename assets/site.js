const root = document.documentElement;
const themeBtn = document.getElementById("theme");
function setTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = t === "dark" ? "Light mode" : "Dark mode";
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch {}
setTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeBtn.addEventListener("click", () => {
  const t = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(t);
  try { localStorage.setItem("theme", t); } catch {}
});

function card({ title, text, link, label, state }) {
  const el = document.createElement("article");
  el.className = "card";
  const add = (tag, value, cls) => {
    const n = document.createElement(tag);
    n.textContent = value;
    if (cls) n.className = cls;
    el.append(n);
    return n;
  };
  add("h3", title);
  if (text) add("p", text);
  if (state) add("span", state, "state");
  if (link) add("a", label || "Open").href = link;
  return el;
}

// Cards come from projects.json: edit that file to add or change a project.
const content = fetch("assets/projects.json")
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((d) => {
    document.getElementById("project-list").replaceChildren(...d.projects.map(card));
    document.getElementById("marsaic-list").replaceChildren(...d.marsaic.map(card));
    return d;
  })
  .catch(() => ({ projects: [] }));

// New public repositories appear by themselves once they have a description on GitHub.
// Anything already listed under Projects is skipped.
fetch("https://api.github.com/users/aashishlamaz/repos?sort=pushed&per_page=6")
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then(async (repos) => {
    const listed = (await content).projects.map((p) => p.link);
    const mine = repos.filter((r) => !r.fork && r.description && !listed.includes(r.html_url));
    if (!mine.length) return;
    const fmt = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });
    document.getElementById("repo-list").replaceChildren(
      ...mine.map((r) => card({
        title: r.name.replace(/-/g, " "),
        text: r.description,
        state: "Updated " + fmt.format(new Date(r.pushed_at)),
        link: r.html_url,
        label: "View on GitHub",
      })));
    document.getElementById("code").hidden = false;
  })
  .catch(() => {});

const share = document.getElementById("share");
share.addEventListener("click", async () => {
  try {
    if (navigator.share) return await navigator.share({ title: document.title, url: location.href });
    await navigator.clipboard.writeText(location.href);
    share.textContent = "Link copied";
  } catch (e) {
    if (e.name !== "AbortError") share.textContent = "Copy the link from the address bar";
  }
});

const links = [...document.querySelectorAll("nav a")];
const targets = links.map((a) => document.querySelector(a.hash));
function mark() {
  let current = -1;
  targets.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) current = links.length - 1;
  links.forEach((a, i) => a.classList.toggle("on", i === current));
}
addEventListener("scroll", mark, { passive: true });
mark();
document.getElementById("year").textContent = new Date().getFullYear();
