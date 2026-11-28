import {useEffect, useRef, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {getLongUrl} from "@/db/apiUrls";
import {storeClicks} from "@/db/apiClicks";

const RedirectLink = () => {
  const {id} = useParams();
  const [error, setError] = useState("");
  const redirectRequest = useRef(null);

  useEffect(() => {
    let active = true;

    if (redirectRequest.current?.id !== id) {
      const promise = getLongUrl(id).then((link) => {
        if (!link) throw new Error("This short link doesn’t exist.");

        return storeClicks({id: link.id, originalUrl: link.original_url});
      });

      redirectRequest.current = {id, promise};
    }

    redirectRequest.current.promise.catch((redirectError) => {
      if (active) {
        setError(
          redirectError instanceof Error
            ? redirectError.message
            : "Unable to open this short link.",
        );
      }
    });

    return () => {
      active = false;
    };
  }, [id]);

  if (!error) {
    return (
      <section className="mx-auto flex min-h-[55vh] w-full max-w-6xl items-center justify-center py-10">
        <p role="status" className="text-sm text-white/60">
          Redirecting you to the destination…
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto flex min-h-[55vh] w-full max-w-6xl items-center justify-center py-10">
      <div className="max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <h1 className="text-xl font-semibold">This link can’t be opened</h1>
        <p role="alert" className="mt-2 text-sm text-white/60">
          {error}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-destructive px-4 text-sm font-medium text-white transition-colors hover:bg-destructive/80"
        >
          Back to Trimrr
        </Link>
      </div>
    </section>
  );
};

export default RedirectLink;
