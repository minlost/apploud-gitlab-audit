import { getEnv } from "@/env";

type QueryParams = Record<string, string | number>;

const MAX_RETRIES = 5;
const MAX_BACKOFF_MS = 30_000;

function buildUrl(path: string, params: QueryParams): string {
  const { GITLAB_BASE_URL } = getEnv();
  const url = new URL(`${GITLAB_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function retryDelayMs(response: Response, attempt: number): number {
  const retryAfter = response.headers.get("retry-after");
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (!Number.isNaN(seconds)) return seconds * 1000;

    const date = Date.parse(retryAfter);
    if (!Number.isNaN(date)) return Math.max(0, date - Date.now());
  }

  return Math.min(MAX_BACKOFF_MS, 2 ** attempt * 1000);
}

export async function gitlabFetch(
  path: string,
  params: QueryParams = {},
): Promise<Response> {
  const { GITLAB_TOKEN } = getEnv();
  const url = buildUrl(path, params);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const response = await fetch(url, {
      headers: { "PRIVATE-TOKEN": GITLAB_TOKEN },
      cache: "no-store",
    });

    if (response.status === 429 && attempt < MAX_RETRIES) {
      await sleep(retryDelayMs(response, attempt));
      continue;
    }

    if (!response.ok) {
      throw new Error(
        `GitLab request failed (${response.status} ${response.statusText}) for ${path}`,
      );
    }

    return response;
  }

  throw new Error(
    `GitLab request failed (429 Too Many Requests) for ${path} after ${MAX_RETRIES} retries`,
  );
}

export async function fetchAllPages<T>(
  path: string,
  params: QueryParams = {},
): Promise<T[]> {
  const results: T[] = [];
  let page = 1;

  while (page > 0) {
    const response = await gitlabFetch(path, { ...params, per_page: 100, page });
    const items = (await response.json()) as T[];
    results.push(...items);

    const nextPage = response.headers.get("x-next-page");
    page = nextPage ? Number(nextPage) : 0;
  }

  return results;
}
