import { ApiResponse } from "../types";

export async function apiFetch<T>(
  url: string,
  options?: Parameters<typeof fetch>[1]
): Promise<T> {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const json: ApiResponse<T> = await response.json();

  if (!json.success) {
    throw new Error(json.error);
  }

  return json.data;
}
