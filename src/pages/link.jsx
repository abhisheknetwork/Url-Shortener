import {useEffect, useMemo, useState} from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Globe2,
  Link2,
  MapPin,
  MousePointerClick,
  QrCode,
} from "lucide-react";
import {Link, useParams} from "react-router-dom";
import {UrlState} from "@/context";
import {getClicksForUrl} from "@/db/apiClicks";
import {getUrl} from "@/db/apiUrls";

const getHostname = (value) => {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return value;
  }
};

const LinkPage = () => {
  const {id} = useParams();
  const {user, loading: userLoading} = UrlState();
  const [url, setUrl] = useState(null);
  const [clicks, setClicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  useEffect(() => {
    if (userLoading || !user?.id || !id) return;

    let active = true;

    const loadLink = async () => {
      setError("");

      try {
        const linkData = await getUrl({id, user_id: user.id});
        const clickData = await getClicksForUrl(linkData.id);

        if (active) {
          setUrl(linkData);
          setClicks(clickData || []);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load this link.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadLink();

    return () => {
      active = false;
    };
  }, [id, user?.id, userLoading]);

  const devices = useMemo(() => {
    const counts = clicks.reduce((result, click) => {
      const device = click.device || "Unknown";
      result[device] = (result[device] || 0) + 1;
      return result;
    }, {});

    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [clicks]);

  const locations = useMemo(() => {
    const counts = clicks.reduce((result, click) => {
      const location = [click.city, click.country].filter(Boolean).join(", ") || "Unknown location";
      result[location] = (result[location] || 0) + 1;
      return result;
    }, {});

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [clicks]);

  const shortCode = url?.custom_url || url?.short_url;
  const shortLink = shortCode ? `${window.location.origin}/${shortCode}` : "";
  const maxDeviceCount = Math.max(...devices.map(([, count]) => count), 1);
  const uniqueCountries = new Set(
    clicks.map((click) => click.country).filter(Boolean),
  ).size;

  const copyShortLink = async () => {
    try {
      await navigator.clipboard.writeText(shortLink);
      setCopied(true);
      setCopyError("");
    } catch {
      setCopyError("Could not copy the link. Please copy it manually.");
    }
  };

  if (userLoading || (user && loading)) {
    return (
      <section className="mx-auto w-full max-w-6xl py-10 sm:py-14">
        <div className="mb-8 h-8 w-48 animate-pulse rounded bg-white/10" />
        <div className="mb-6 h-36 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto flex min-h-[55vh] w-full max-w-6xl items-center justify-center py-10">
        <div className="max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <Link2 className="mx-auto mb-4 size-8 text-destructive" />
          <h1 className="text-xl font-semibold">Sign in to view link analytics</h1>
          <p className="mt-2 text-sm text-white/60">
            Your link details and click insights are available after you sign in.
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
      <Link
        to="/dashboard"
        className="mb-8 inline-flex items-center gap-2 text-sm text-white/55 transition-colors hover:text-white"
      >
        <ArrowLeft className="size-4" />
        Back to dashboard
      </Link>

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6">
          <h1 className="font-semibold text-red-200">Couldn’t load this link</h1>
          <p role="alert" className="mt-2 text-sm text-red-200/80">
            {error}
          </p>
        </div>
      ) : url ? (
        <>
          <div className="mb-8">
            <p className="mb-2 text-sm font-medium text-destructive">LINK ANALYTICS</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {url.title || getHostname(url.original_url)}
            </h1>
            <p className="mt-2 truncate text-sm text-white/55 sm:text-base">
              Destination: {url.original_url}
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-white/45">
                Your short link
              </p>
              <p className="truncate text-lg font-semibold text-destructive sm:text-xl">
                {shortLink}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={copyShortLink}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-destructive px-4 text-sm font-medium text-white transition-colors hover:bg-destructive/80"
              >
                {copied ? (
                  <>
                    <Check className="size-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-4" />
                    Copy link
                  </>
                )}
              </button>
              <a
                href={url.original_url}
                target="_blank"
                rel="noreferrer"
                aria-label="Open destination URL"
                className="inline-flex size-10 items-center justify-center rounded-lg border border-white/10 text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <ExternalLink className="size-4" />
              </a>
            </div>
          </div>

          {copyError && (
            <p role="status" className="mb-6 text-right text-sm text-red-300">
              {copyError}
            </p>
          )}

          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-white/60">Total clicks</span>
                <MousePointerClick className="size-5 text-destructive" />
              </div>
              <p className="text-3xl font-semibold tracking-tight">
                {clicks.length.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-white/45">All-time link visits</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-white/60">Locations</span>
                <MapPin className="size-5 text-destructive" />
              </div>
              <p className="text-3xl font-semibold tracking-tight">
                {uniqueCountries.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-white/45">Countries reached</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-white/60">Device types</span>
                <Globe2 className="size-5 text-destructive" />
              </div>
              <p className="text-3xl font-semibold tracking-tight">{devices.length}</p>
              <p className="mt-1 text-xs text-white/45">Devices used to open this link</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
                <div className="mb-6">
                  <h2 className="font-semibold">Devices</h2>
                  <p className="mt-1 text-sm text-white/50">
                    How visitors opened your link.
                  </p>
                </div>
                {devices.length ? (
                  <div className="space-y-5">
                    {devices.map(([device, count]) => (
                      <div key={device}>
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="capitalize text-white/75">{device}</span>
                          <span className="text-white/50">
                            {count.toLocaleString()}{" "}
                            <span className="text-white/35">
                              ({Math.round((count / clicks.length) * 100)}%)
                            </span>
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-destructive"
                            style={{width: `${(count / maxDeviceCount) * 100}%`}}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-white/45">
                    Device insights will appear after your first click.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
                <div className="mb-6">
                  <h2 className="font-semibold">Top locations</h2>
                  <p className="mt-1 text-sm text-white/50">
                    Where your visitors are coming from.
                  </p>
                </div>
                {locations.length ? (
                  <div className="space-y-3">
                    {locations.map(([location, count], index) => (
                      <div
                        key={location}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-xs text-white/50">
                            {index + 1}
                          </span>
                          <span className="truncate text-sm text-white/75">
                            {location}
                          </span>
                        </div>
                        <span className="shrink-0 text-sm font-medium">
                          {count.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-white/45">
                    Location insights will appear after your first click.
                  </p>
                )}
              </section>
            </div>

            <aside className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center sm:p-6">
              <div className="mb-4 flex items-center justify-center gap-2">
                <QrCode className="size-4 text-destructive" />
                <h2 className="font-semibold">QR code</h2>
              </div>
              {url.qr ? (
                <a
                  href={url.qr}
                  target="_blank"
                  rel="noreferrer"
                  className="mx-auto block w-fit rounded-xl bg-white p-3 transition-transform hover:scale-[1.02]"
                  aria-label="Open QR code image"
                >
                  <img
                    src={url.qr}
                    alt={`QR code for ${shortLink}`}
                    className="size-40 object-contain"
                  />
                </a>
              ) : (
                <div className="mx-auto flex size-40 items-center justify-center rounded-xl border border-dashed border-white/10 text-white/35">
                  <QrCode className="size-10" />
                </div>
              )}
              <p className="mt-4 text-xs leading-5 text-white/45">
                Scan to open your short link on a mobile device.
              </p>
            </aside>
          </div>
        </>
      ) : null}
    </section>
  );
};

export default LinkPage;
