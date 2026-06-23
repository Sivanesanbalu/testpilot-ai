import { useEffect, useState } from "react";

export function useSyntheticFailures() {
  const [failures, setFailures] = useState([]);

  const loadFailures = async () => {
    const res = await fetch(
      "http://localhost:8000/synthetic/failures"
    );

    const data = await res.json();

    setFailures(data.data || []);
  };

  useEffect(() => {
    loadFailures();
  }, []);

  return {
    failures,
    refresh: loadFailures,
  };
}