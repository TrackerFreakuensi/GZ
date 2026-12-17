const { API_BASE_URL, API_TOKEN } = process.env;

if (!API_BASE_URL) {
  throw new Error("API_BASE_URL belum diisi di file .env");
}

export async function apiGet(path, params = {}) {
  const url = new URL(`${API_BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  const headers = { Accept: "application/json" };
  if (API_TOKEN) headers.Authorization = `Bearer ${API_TOKEN}`;

  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`GET ${path} gagal: HTTP ${response.status}`);
  }

  return response.json();
}