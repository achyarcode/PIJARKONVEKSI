const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

export type HealthResponse = {
  status: string;
  uptime: number;
  timestamp: string;
};

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/health`);

  if (!response.ok) {
    throw new Error('Gagal memuat status API.');
  }

  const payload = (await response.json()) as { data: HealthResponse };
  return payload.data;
}
