import { CONFIG } from './config.js';

let jwtToken: string = CONFIG.JWT_TOKEN;

export function setJWTToken(token: string) {
  jwtToken = token;
}

export function getJWTToken(): string {
  return jwtToken;
}

export function hasAuth(): boolean {
  return !!jwtToken;
}

export async function login(username: string, password: string): Promise<boolean> {
  try {
    const res = await fetch(`${CONFIG.API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) return false;

    const data = await res.json();
    if (data.token) {
      setJWTToken(data.token);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
