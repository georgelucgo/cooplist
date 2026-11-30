const API_URL = "http://localhost:3000";

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("cooplist-token");

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();

  if (
    res.status === 401 &&
    path !== "/login" &&
    path !== "/register"
  ) {
    localStorage.removeItem("cooplist-token");
    localStorage.removeItem("cooplist-user");

    window.location.replace("/login?expired=1");

    throw new Error("Sessão expirada ou inválida");
  }

  if (!res.ok) {
    throw new Error(data.error || "Erro inesperado");
  }

  return data as T;
}