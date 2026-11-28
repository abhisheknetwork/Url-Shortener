import {useState} from "react";
import {Link, useNavigate, useSearchParams} from "react-router-dom";
import {login, signup} from "@/db/apiAuth";
import {createUrl} from "@/db/apiUrls";
import {UrlState} from "@/context";
import useFetch from "@/hooks/use-fetch";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

const getAuthErrorMessage = (error) => {
  const message =
    error instanceof Error ? error.message : "Unable to authenticate. Please try again.";

  if (/email.*rate.?limit|rate.?limit.*email/i.test(message)) {
    return "Supabase has temporarily limited confirmation emails. Wait before trying again, or configure custom SMTP in your Supabase Auth settings. If you already created an account, switch to Sign in after confirming your email.";
  }

  if (/row-level security policy for table ["']?urls["']?/i.test(message)) {
    return "Supabase is blocking link creation. Add an INSERT policy on public.urls that checks auth.uid() = user_id.";
  }

  return message;
};

const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {user, fetchUser, loading: userLoading} = UrlState();
  const {loading: loginLoading, fn: submitLogin} = useFetch(login);
  const {loading: signupLoading, fn: submitSignup} = useFetch(signup);
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const pendingUrl = searchParams.get("createNew");
  const loading = loginLoading || signupLoading;
  const [creatingLink, setCreatingLink] = useState(false);

  const createPendingLink = async (account) => {
    if (!pendingUrl) return;
    if (!account?.id) throw new Error("Sign in before creating a short link.");

    let parsedUrl;
    try {
      parsedUrl = new URL(pendingUrl);
    } catch {
      throw new Error("Please enter a valid URL to shorten.");
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Only HTTP and HTTPS links can be shortened.");
    }

    const [createdLink] = await createUrl({
      title: parsedUrl.hostname.replace(/^www\./, ""),
      longUrl: parsedUrl.href,
      user_id: account.id,
    });

    if (!createdLink?.id) {
      throw new Error("The short link could not be created.");
    }

    navigate(`/link/${createdLink.id}`, {replace: true});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setCreatingLink(Boolean(pendingUrl));

    try {
      if (isSignup) {
        const result = await submitSignup({name: name.trim(), email, password});

        if (!result.session) {
          setSuccessMessage("Account created. Check your email to confirm it, then sign in.");
          setIsSignup(false);
          return;
        }
      } else {
        await submitLogin({email, password});
      }

      const account = await fetchUser();
      if (pendingUrl) {
        await createPendingLink(account);
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setCreatingLink(false);
    }
  };

  const handleCreatePendingLink = async () => {
    setErrorMessage("");
    setCreatingLink(true);

    try {
      await createPendingLink(user);
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setCreatingLink(false);
    }
  };

  const toggleMode = () => {
    setIsSignup((current) => !current);
    setErrorMessage("");
    setSuccessMessage("");
  };

  if (userLoading) {
    return (
      <section className="mx-auto flex min-h-[50vh] w-full max-w-md items-center justify-center">
        <p className="text-sm text-white/60">Checking your account…</p>
      </section>
    );
  }

  if (user && pendingUrl) {
    return (
      <section className="mx-auto flex w-full max-w-md flex-col gap-6 py-10 sm:py-16">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">Ready to shorten your link?</h1>
          <p className="break-all text-sm text-muted-foreground">{pendingUrl}</p>
        </div>
        {errorMessage && (
          <p role="alert" className="text-sm text-red-400">
            {errorMessage}
          </p>
        )}
        <Button
          type="button"
          onClick={handleCreatePendingLink}
          disabled={creatingLink}
          className="h-10 w-full"
        >
          {creatingLink ? "Creating your link..." : "Create short link"}
        </Button>
        <Link
          to="/dashboard"
          className="text-center text-sm text-muted-foreground underline underline-offset-4"
        >
          Back to dashboard
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-6 py-10 sm:py-16">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isSignup
            ? "Sign up to create and manage your short links."
            : "Sign in to continue to your links."}
        </p>
      </div>

      {pendingUrl && (
        <p className="break-all rounded-lg border border-border p-3 text-sm text-muted-foreground">
          Sign in to continue with: <span className="text-foreground">{pendingUrl}</span>
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {isSignup && (
          <label className="flex flex-col gap-2 text-sm font-medium">
            Name
            <Input
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
          </label>
        )}

        <label className="flex flex-col gap-2 text-sm font-medium">
          Email
          <Input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium">
          Password
          <Input
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            minLength={6}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={isSignup ? "At least 6 characters" : "Your password"}
          />
        </label>

        {errorMessage && (
          <p role="alert" className="text-sm text-red-400">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p role="status" className="text-sm text-green-400">
            {successMessage}
          </p>
        )}

        <Button type="submit" disabled={loading || creatingLink} className="h-10 w-full">
          {loading || creatingLink
            ? "Please wait..."
            : isSignup
              ? "Create account"
              : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? "Already have an account?" : "New to Trimrr?"}{" "}
        <button
          type="button"
          onClick={toggleMode}
          className="font-medium text-foreground underline underline-offset-4"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </button>
      </p>

      <Link to="/" className="text-center text-sm text-muted-foreground underline underline-offset-4">
        Back to home
      </Link>
    </section>
  );
};

export default Auth;
