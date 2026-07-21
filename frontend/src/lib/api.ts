export class AuthError extends Error {
  constructor() {
    super("Not authenticated");
    this.name = "AuthError";
  }
}

export type User = {
  username: string;
};

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function fetchMe(): Promise<User> {
  const response = await fetch("/api/me", { credentials: "include" });
  if (response.status === 401) {
    throw new AuthError();
  }
  return parseJson<User>(response);
}

export async function login(username: string, password: string): Promise<User> {
  const response = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });

  if (response.status === 401) {
    throw new AuthError();
  }

  return parseJson<User>(response);
}

export async function logout(): Promise<void> {
  const response = await fetch("/api/logout", {
    method: "POST",
    credentials: "include",
  });
  await parseJson<{ ok: boolean }>(response);
}
