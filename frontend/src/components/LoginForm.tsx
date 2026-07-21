type LoginFormProps = {
  error: string | null;
  loading: boolean;
  onSubmit: (username: string, password: string) => void;
};

export const LoginForm = ({ error, loading, onSubmit }: LoginFormProps) => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute left-0 top-0 h-[420px] w-[420px] -translate-x-1/3 -translate-y-1/3 rounded-full bg-[radial-gradient(circle,_rgba(32,157,215,0.25)_0%,_rgba(32,157,215,0.05)_55%,_transparent_70%)]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[520px] w-[520px] translate-x-1/4 translate-y-1/4 rounded-full bg-[radial-gradient(circle,_rgba(117,57,145,0.18)_0%,_rgba(117,57,145,0.05)_55%,_transparent_75%)]" />

      <main className="relative mx-auto flex min-h-screen max-w-md items-center px-6 py-16">
        <section className="w-full rounded-[32px] border border-[var(--stroke)] bg-white/90 p-8 shadow-[var(--shadow)] backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--gray-text)]">
            Sign in
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-[var(--navy-dark)]">
            Kanban Studio
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--gray-text)]">
            Use the demo credentials to open your board.
          </p>

          <form
            className="mt-8 flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const data = new FormData(form);
              onSubmit(
                String(data.get("username") ?? ""),
                String(data.get("password") ?? "")
              );
            }}
          >
            <label className="flex flex-col gap-2 text-sm font-semibold text-[var(--navy-dark)]">
              Username
              <input
                name="username"
                autoComplete="username"
                defaultValue="user"
                className="rounded-2xl border border-[var(--stroke)] px-4 py-3 font-normal outline-none ring-[var(--primary-blue)] focus:ring-2"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold text-[var(--navy-dark)]">
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                defaultValue="password"
                className="rounded-2xl border border-[var(--stroke)] px-4 py-3 font-normal outline-none ring-[var(--primary-blue)] focus:ring-2"
              />
            </label>
            {error ? (
              <p className="text-sm font-semibold text-[var(--secondary-purple)]">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-full bg-[var(--secondary-purple)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};
