/**
 * CS Lab Portal API Configuration
 * Configures the base URL for the PHP REST API backend.
 * Uses NEXT_PUBLIC_API_URL from environment variables if set.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost/cs-lab-backend/api';

/**
 * Standard fetch helper for the PHP REST API with JSON headers and error handling.
 */
export async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Request to ${endpoint} failed (${response.status}): ${errorText}`);
  }

  return response.json();
}
