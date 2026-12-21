const tile = "relative overflow-hidden rounded-3xl bg-cover bg-center shadow-2xl shadow-black/50";

function Tile({ n, className = "", children }: { n: number; className?: string; children?: React.ReactNode }) {
  return (
    <div
      className={`${tile} ${className}`}
      style={{
        backgroundImage: `url('/collage-${n}.webp'), linear-gradient(135deg,#7f1d1d,#000000)`,
      }}
    >
      {children}
    </div>
  );
}

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Left: collage side */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-black p-10 text-white lg:flex">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-red-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-red-800/30 blur-3xl" />

        <div className="relative text-3xl font-black tracking-tight">
          SO<span className="text-red-600">YOU</span>HUB
        </div>

        {/* Collage */}
        <div className="relative mx-auto my-6 grid w-full max-w-xl grid-cols-2 gap-4">
          <div className="flex flex-col gap-4">
            <Tile n={1} className="h-82">
              <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> LIVE
              </span>
            </Tile>
            <Tile n={3} className="h-58" />
          </div>
          <div className="flex flex-col gap-4">
            <Tile n={2} className="h-58">
              <span className="absolute bottom-4 left-4 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                12.4K watching
              </span>
            </Tile>
            <Tile n={4} className="h-82">
              <span className="absolute bottom-4 right-4 rounded-2xl bg-white/20 px-3 py-2 text-xs font-semibold backdrop-blur-md">
                Sales today <b className="block text-lg">+$2,340</b>
              </span>
            </Tile>
          </div>
        </div>

        <div className="relative">
          <h2 className="text-4xl font-black leading-[1.05] tracking-tight">
            Go live. Sell more.
            <br />
            <span className="text-red-500">Grow together.</span>
          </h2>
          <p className="mt-3 text-sm text-white/70">
            Manage your TikTok Shop and YouTube lives, hosts and sales in one place.
          </p>
        </div>
      </section>

      {/* Right: form side */}
      <section className="flex flex-col items-center justify-center bg-white p-6 sm:p-12">
        <div className="mb-8 text-3xl font-black tracking-tight lg:hidden">
          SO<span className="text-red-600">YOU</span>HUB
        </div>
        <div className="w-full max-w-sm">{children}</div>
        <p className="mt-10 text-xs text-gray-400">© 2026 SOYOUHUB. All rights reserved.</p>
      </section>
    </main>
  );
}