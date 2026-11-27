import { Link } from 'react-router-dom';
import { FolderKanban, Home } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#faf8f5]">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-garden-cream flex items-center justify-center text-garden-slate mb-4">
          <FolderKanban className="w-8 h-8" />
        </div>
        <h1 className="text-6xl font-extrabold text-garden-moss tracking-tight">404</h1>
        <h2 className="text-xl font-bold text-garden-moss mt-2">Page Not Found</h2>
        <p className="text-xs text-garden-stone mt-2">
          The page you requested does not exist or may have been moved.
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-garden-slate text-white text-xs font-bold shadow-sm hover:bg-[#5e6194] transition-all"
        >
          <Home className="w-4 h-4" /> Return to Dashboard
        </Link>
      </div>
    </div>
  );
};
