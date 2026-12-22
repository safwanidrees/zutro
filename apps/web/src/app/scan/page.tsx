// Scanner page for the door team. Owner: web lead (UI) + security lead (verification + sync).
// Door staff role only. Must work in flight mode: see docs/PLAN.md "Offline scanning".
//
// Planned modules:
//   camera:  read QR from the phone camera (browser QR scan library)
//   verify:  @zutro/qr verifyToken() offline + local "already scanned" check
//   store:   IndexedDB: event key, attendee list (encrypted), pending scans
//   sync:    POST {API}/scanner/sync when online, shows "12 scans waiting to sync"
export default function ScanPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-black p-6 text-white">
      <h1 className="text-3xl font-bold">Zutro Scanner</h1>
      <p className="text-zinc-400">TODO: pick event, download list, open camera.</p>
      <div className="w-full max-w-sm rounded-2xl bg-green-600 p-6 text-center text-2xl font-bold">
        Welcome, [name] ✅
      </div>
    </main>
  );
}
