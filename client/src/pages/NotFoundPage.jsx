import { Link } from "react-router-dom";
import { Home, AlertTriangle } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="relative mb-8">
          <div className="text-[8rem] font-black text-transparent bg-clip-text bg-gradient-to-b from-brand-400 to-emerald-600 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 text-[8rem] font-black text-brand-500/10 blur-2xl leading-none select-none">
            404
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-yellow-400" />
          <h1 className="text-xl font-semibold text-white">Page Not Found</h1>
        </div>

        <p className="text-gray-400 text-sm mb-8 leading-relaxed">
          The page you are looking for does not exist or has been moved.
          <br />
          Return to the dashboard or home to continue.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-medium transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}

