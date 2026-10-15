const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function createPlan(payload) {
  return request("/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function register(payload) {
  return request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function login(payload) {
  return request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function loginWithGoogle(accessToken) {
  return request("/api/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ access_token: accessToken }),
  });
}

export async function refreshToken(refreshTokenValue) {
  return request("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshTokenValue }),
  });
}

export async function logout(refreshTokenValue) {
  return request("/api/auth/logout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshTokenValue }),
  });
}

export async function getMe(token) {
  return request("/api/auth/me", {
    headers: withAuthHeader(token),
  });
}

export async function updateProfile(payload, token) {
  return request("/api/auth/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...withAuthHeader(token) },
    body: JSON.stringify(payload),
  });
}

export async function changePassword(payload, token) {
  return request("/api/auth/change-password", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...withAuthHeader(token) },
    body: JSON.stringify(payload),
  });
}

export async function listSavedPlans(token, filters = {}) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.city) params.set("city", filters.city);

  return request("/api/saved-plans", {
    pathSuffix: params.toString() ? `?${params.toString()}` : "",
    headers: withAuthHeader(token),
  });
}

export async function getSavedPlan(id, token) {
  return request(`/api/saved-plans/${id}`, {
    headers: withAuthHeader(token),
  });
}

export async function savePlan(payload, token) {
  return request("/api/saved-plans", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...withAuthHeader(token) },
    body: JSON.stringify(payload),
  });
}

export async function deleteSavedPlan(id, token) {
  return request(`/api/saved-plans/${id}`, { method: "DELETE", headers: withAuthHeader(token) });
}

export async function listFavorites(token, filters = {}) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);

  return request("/api/favorites", {
    pathSuffix: params.toString() ? `?${params.toString()}` : "",
    headers: withAuthHeader(token),
  });
}

export async function createFavorite(payload, token) {
  return request("/api/favorites", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...withAuthHeader(token) },
    body: JSON.stringify(payload),
  });
}

export async function deleteFavorite(id, token) {
  return request(`/api/favorites/${id}`, {
    method: "DELETE",
    headers: withAuthHeader(token),
  });
}

async function request(path, options = {}) {
  let res;

  try {
    const pathSuffix = options.pathSuffix || "";
    const { pathSuffix: _ignored, ...fetchOptions } = options;
    res = await fetch(`${API_BASE_URL}${path}${pathSuffix}`, fetchOptions);
  } catch {
    throw new Error("Backend API'ye baglanilamadi. Sunucunun calistigini kontrol edin.");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Request failed");
  }

  return res.json();
}

function withAuthHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
