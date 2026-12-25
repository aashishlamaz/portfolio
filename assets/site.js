function card({ title, text, link, label, state, icon }) {
  const el = document.createElement("article");
  el.className = "card";
  if (icon) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#i-" + icon);
    svg.setAttribute("class", "icon " + icon);
    svg.setAttribute("aria-hidden", "true");
    svg.append(use);
    el.append(svg);
  }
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

// A project with an image is shown as a large picture card.
function job({ title, kind, text, link, label, image }) {
  const el = document.createElement("article"), body = document.createElement("div"), img = document.createElement("img");
  el.className = "job";
  Object.assign(img, { src: image, width: 1280, height: 740, loading: "lazy", alt: `Screenshot of ${title}` });
  const add = (tag, value, cls = "") => {
    const n = document.createElement(tag);
    n.textContent = value;
    n.className = cls;
    body.append(n);
    return n;
  };
  add("p", kind, "kind");
  add("h3", title);
  add("p", text);
  add("a", label).href = link;
  el.append(img, body);
  return el;
}

// Cards come from projects.json: edit that file to add or change a project.
async function loadJson(url, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((done) => setTimeout(done, 400 * i));
    }
  }
}

const content = loadJson("assets/projects.json")
  .then((d) => {
    document.querySelectorAll("[data-list]").forEach((el) => el.replaceChildren(...d[el.dataset.list].map((x) => (x.image ? job(x) : card(x)))));
    return d;
  })
  .catch(() => ({ projects: [] }));

// New public repositories appear by themselves once they have a description on GitHub.
// Anything already listed under Projects is skipped.
fetch("https://api.github.com/users/aashishlamaz/repos?sort=pushed&per_page=6")
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then(async (repos) => {
    const listed = (await content).projects.map((p) => p.link.split("/").filter(Boolean).pop().toLowerCase());
    const mine = repos.filter((r) => !r.fork && r.description && !listed.includes(r.name.toLowerCase()));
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

const menu = document.getElementById("menu"), nav = document.getElementById("nav");
const openMenu = (on) => { nav.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); menu.textContent = on ? "Close" : "Menu"; };
menu.addEventListener("click", () => openMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) openMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") openMenu(false); });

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
