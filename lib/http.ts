import axios, { type AxiosInstance } from "axios";
import { wrapper } from "axios-cookiejar-support";
import { CookieJar } from "tough-cookie";

// Server responds in ~80ms when OK, but silently drops ~20-50% of TCP connections.
// Use aggressive short timeout so we detect drops fast and retry quickly.
const REQUEST_TIMEOUT = 3000;

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8",
  Connection: "keep-alive",
};

export function createSession(): AxiosInstance {
  return wrapper(
    axios.create({
      jar: new CookieJar(),
      withCredentials: true,
      maxRedirects: 10,
      timeout: REQUEST_TIMEOUT,
      headers: BROWSER_HEADERS,
    })
  );
}

/**
 * Staggered parallel race.
 * Fires attempts at intervals. Returns first success. All fail → throw.
 */
export function staggeredRace<T>(
  fn: () => Promise<T>,
  maxAttempts: number,
  staggerMs: number
): Promise<T> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let completed = 0;
    const errors: Error[] = [];

    for (let i = 0; i < maxAttempts; i++) {
      setTimeout(() => {
        if (settled) return;

        fn()
          .then((result) => {
            if (!settled) {
              settled = true;
              resolve(result);
            }
          })
          .catch((err) => {
            errors.push(err instanceof Error ? err : new Error(String(err)));
            completed++;
            if (completed >= maxAttempts && !settled) {
              settled = true;
              reject(errors[0]);
            }
          });
      }, i * staggerMs);
    }
  });
}
