import {useEffect, useMemo, useState} from "react";
import {
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Link2,
  MousePointerClick,
  Search,
} from "lucide-react";
import {Link} from "react-router-dom";
import {UrlState} from "@/context";
import {getClicksForUrls} from "@/db/apiClicks";
import {getUrls} from "@/db/apiUrls";
import {Input} from "@/components/ui/input";

const getHostname = (value) => {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return value;
  }
};

const Dashboard = () => {
  const {user, loading: userLoading} = UrlState();
  const [urls, setUrls] = useState([]);
  const [clicks, setClicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [copyError, setCopyError] = useState("");

  useEffect(() => {
    if (userLoading || !user?.id) return;

    let active = true;

    const loadDashboard = async () => {
      setError("");

      try {
        const userUrls = await getUrls(user.id);
        const userClicks = userUrls.length
          ? await getClicksForUrls(userUrls.map((url) => url.id))
          : [];

        if (userClicks === null) {
          throw new Error("Unable to load link analytics.");
        }

        if (active) {
          setUrls(userUrls);
          setClicks(userClicks);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load your dashboard.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [user?.id, userLoading]);

  const clickCounts = useMemo(
    () =>
      clicks.reduce((counts, click) => {
        counts[click.url_id] = (counts[click.url_id] || 0) + 1;
        return counts;
      }, {}),
    [clicks],
  );

  const filteredUrls = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return urls;

    return urls.filter((url) =>
      [url.title, url.original_url, url.short_url, url.custom_url]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [search, urls]);

  const topUrl = urls.reduce(
    (best, url) =>
      !best || (clickCounts[url.id] || 0) > (clickCounts[best.id] || 0)
        ? url
        : best,
    null,
  );
  const totalClicks = clicks.length;
  const firstName = user?.user_metadata?.name?.trim().split(/\s+/)[0];

  const copyShortLink = async (url) => {
    const shortCode = url.custom_url || url.short_url;
    const shortLink = `${window.location.host}/${shortCode}`;

    try {
      await navigator.clipboard.writeText(shortLink);
      setCopiedId(url.id);
      setCopyError("");
    } catch {
      setCopyError("Could not copy the link. Please copy it manually.");
    }
  };

  if (userLoading || (user && loading)) {
    return (
      <section className="mx-auto w-full max-w-6xl py-10 sm:py-14">
        <div className="mb-8 h-8 w-56 animate-pulse rounded bg-white/10" />
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto flex min-h-[55vh] w-full max-w-6xl items-center justify-center py-10">
        <div className="max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <Link2 className="mx-auto mb-4 size-8 text-destructive" />
          <h1 className="text-xl font-semibold">Sign in to view your links</h1>
          <p className="mt-2 text-sm text-white/60">
            Your Trimrr dashboard and link analytics are available after you sign in.
          </p>
          <Link
            to="/auth"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-destructive px-4 text-sm font-medium text-white transition-colors hover:bg-destructive/80"
          >
            Sign in
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-6xl py-10 sm:py-14">
      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-destructive">TRIMRR DASHBOARD</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {firstName ? `Welcome back, ${firstName}` : "Your links"}
        </h1>
        <p className="mt-2 text-sm text-white/60 sm:text-base">
          A clear view of your short links and how they’re performing.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-red-200"
        >
          {error}
        </div>
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-white/60">Short links</span>
                <Link2 className="size-5 text-destructive" />
              </div>
              <p className="text-3xl font-semibold tracking-tight">{urls.length}</p>
              <p className="mt-1 text-xs text-white/45">Links in your account</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-white/60">Total clicks</span>
                <MousePointerClick className="size-5 text-destructive" />
              </div>
              <p className="text-3xl font-semibold tracking-tight">
                {totalClicks.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-white/45">Across all your links</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-white/60">Top link</span>
                <BarChart3 className="size-5 text-destructive" />
              </div>
              <p className="truncate text-lg font-semibold">
                {topUrl ? topUrl.title || getHostname(topUrl.original_url) : "—"}
              </p>
              <p className="mt-1 text-xs text-white/45">
                {topUrl
                  ? `${(clickCounts[topUrl.id] || 0).toLocaleString()} clicks`
                  : "Your best-performing link"}
              </p>
            </div>
          </div>

          <div
            id="recent-links"
            className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]"
          >
            <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="text-lg font-semibold">Your links</h2>
                <p className="mt-1 text-sm text-white/50">
                  Manage and share your shortened URLs.
                </p>
              </div>
              {urls.length > 0 && (
                <div className="relative w-full sm:max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40" />
                  <Input
                    aria-label="Search links"
                    placeholder="Search your links"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="h-10 border-white/10 bg-black/40 pl-9 placeholder:text-white/40"
                  />
                </div>
              )}
            </div>

            {urls.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-14 text-center sm:py-20">
                <div className="mb-5 flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                  <Link2 className="size-6 text-white/60" />
                </div>
                <h3 className="text-lg font-semibold">Your links will appear here</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">
                  Once you create a short link, you’ll be able to copy it and track its clicks from this dashboard.
                </p>
              </div>
            ) : filteredUrls.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-white/55">
                No links match “{search}”.
              </p>
            ) : (
              <div className="divide-y divide-white/[0.07]">
                {filteredUrls.map((url) => {
                  const shortCode = url.custom_url || url.short_url;
                  const shortLink = `${window.location.host}/${shortCode}`;
                  const clickCount = clickCounts[url.id] || 0;

                  return (
                    <div
                      key={url.id}
                      className="grid gap-4 p-5 transition-colors hover:bg-white/[0.02] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-white/70">
                          <Link2 className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {url.title || getHostname(url.original_url)}
                          </p>
                          <p className="mt-1 truncate text-sm text-destructive">
                            {shortLink}
                          </p>
                          <p className="mt-1 truncate text-xs text-white/45">
                            {url.original_url}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="min-w-16 text-left sm:text-right">
                          <p className="font-semibold">{clickCount.toLocaleString()}</p>
                          <p className="text-xs text-white/45">
                            {clickCount === 1 ? "click" : "clicks"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyShortLink(url)}
                          aria-label={`Copy ${shortLink}`}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-white/75 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
                        >
                          {copiedId === url.id ? (
                            <>
                              <Check className="size-4 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="size-4" />
                              Copy
                            </>
                          )}
                        </button>
                        <a
                          href={url.original_url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open destination for ${shortLink}`}
                          className="inline-flex size-9 items-center justify-center rounded-lg border border-white/10 text-white/60 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
                        >
                          <ExternalLink className="size-4" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {copyError && (
            <p role="status" className="mt-3 text-right text-sm text-red-300">
              {copyError}
            </p>
          )}
        </>
      )}
    </section>
  );
};

export default Dashboard;
