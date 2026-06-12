"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export default function TestPage() {
  const [data, setData] = useState<any>(null);

  const connect = async () => {
    const res = await api.get("/");
    setData(res.data);
  };

  return (
    <div className="p-10">
      <button
        onClick={connect}
        className="bg-black text-white px-4 py-2 rounded"
      >
        Test Backend
      </button>

      <pre className="mt-4">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}