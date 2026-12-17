const API = "/api/clips";
const $ = (id) => document.getElementById(id);
let page = 1;
let query = "";

function el(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text; // textContent aman dari injeksi HTML
  return node;
}

function card(clip) {
  const article = el("article");
  const button = el("button");
  button.className = "media";
  button.setAttribute("aria-label", "Buka media");

  const img = el("img");
  img.src = clip.thumbnail_url;
  img.loading = "lazy";
  img.alt = "";
  button.append(img);

  button.onclick = () => {
    if (clip.type !== "video") {
      button.classList.toggle("open");
      return;
    }
    const video = el("video");
    video.src = clip.media_url;
    video.poster = clip.thumbnail_url;
    video.controls = true;
    video.preload = "none";
    button.replaceWith(video);
  };

  const link = el("a", "Lihat sumber");
  link.href = clip.page_url;
  link.target = "_blank";
  link.rel = "noopener";

  article.append(
    button,
    el("p", `Diunggah ${clip.date.slice(0, 10)} (${clip.type})`),
    el("p", clip.caption.slice(0, 160)),
    link
  );
  return article;
}

async function load() {
  $("status").textContent = "Memuat...";
  $("more").hidden = true;

  try {
    const url = new URL(API, location.origin);
    url.search = new URLSearchParams({ q: query, text_card: 0, per_page: 12, page });
    if (!query) url.searchParams.delete("q");

    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    $("list").append(...data.results.map(card));
    $("status").textContent = data.total
      ? `${data.total.toLocaleString("id-ID")} hasil`
      : "Tidak ada hasil. Coba kata kunci lain.";
    $("more").hidden = page >= data.pages;
  } catch (error) {
    $("status").textContent = `Gagal memuat data (${error.message}). Coba lagi.`;
    $("more").hidden = false;
    if (page > 1) page--;
  }
}

$("form").onsubmit = (event) => {
  event.preventDefault();
  query = $("q").value.trim();
  page = 1;
  $("list").replaceChildren();
  load();
};

$("more").onclick = () => {
  if ($("list").children.length) page++;
  load();
};

load();