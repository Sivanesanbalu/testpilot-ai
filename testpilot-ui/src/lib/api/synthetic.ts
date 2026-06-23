const API_BASE = "http://localhost:8000";

export async function getSyntheticRuns() {
  const res = await fetch(
    `${API_BASE}/synthetic/runs`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch runs");
  }

  return res.json();
}

export async function getSyntheticFailures() {
  const res = await fetch(
    `${API_BASE}/synthetic/failures`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch failures");
  }

  return res.json();
}