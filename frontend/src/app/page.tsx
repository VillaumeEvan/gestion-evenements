export default async function Home() {
  const res = await fetch("http://localhost:3000/api/health", { cache: "no-store" }).catch(() => null);
  const data = res ? await res.json().catch(() => null) : null;

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">MIF10 – Fullstack OK ✅</h1>

      <div className="mt-6 rounded-2xl bg-white p-6 shadow">
        <p className="font-semibold">Backend via proxy Next :</p>
        <pre className="mt-3 rounded-xl bg-gray-100 p-4 text-sm overflow-auto">
          {JSON.stringify(data ?? { ok: false }, null, 2)}
        </pre>
      </div>
    </main>
  );
}