import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";

export function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-app p-4">
      <div className="rounded-3xl bg-white/70 p-8 text-center backdrop-blur-2xl">
        <h1 className="text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">The page you requested does not exist.</p>
        <Link to="/" className="mt-4 inline-block">
          <Button>Back to Home</Button>
        </Link>
      </div>
    </div>
  );
}
