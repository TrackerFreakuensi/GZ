import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { apiGet } from "./api.js";

// Hanya file ini yang boleh diakses, jadi .env tidak bisa dibuka dari browser
const files = {
  "/": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/script.js": ["script.js", "text/javascript"],
};

// Hanya parameter ini yang diteruskan ke API
const allowed = ["q", "type", "page", "per_page", "text_card"];

createServer(async (req, res) => {
  const send = (status, type, body) => {
    res.writeHead(status, { "Content-Type": `${type}; charset=utf-8` });
    res.end(body);
  };

  try {
    const url = new URL(req.url, "http://localhost");

    if (url.pathname === "/api/clips") {
      const params = Object.fromEntries(
        [...url.searchParams].filter(([key]) => allowed.includes(key))
      );
      const data = await apiGet("/v1/clips", params);
      return send(200, "application/json", JSON.stringify(data));
    }

    if (!Object.hasOwn(files, url.pathname)) {
      return send(404, "text/plain", "Tidak ditemukan");
    }

    const [name, type] = files[url.pathname];
    send(200, type, await readFile(new URL(`./public/${name}`, import.meta.url)));
  } catch (error) {
    console.error(error.message);
    send(502, "application/json", JSON.stringify({ error: "Gagal mengambil data" }));
  }
}).listen(3000, () => console.log("Buka http://localhost:3000"));