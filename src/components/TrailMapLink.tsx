import { PawPrint } from "lucide-react";
import { Link } from "react-router-dom";

export function TrailMapLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/guides/retki#retkikartta" onClick={onClick} className="site-link trail-map-link">
      <svg width="54" height="28" viewBox="0 0 54 28" fill="none" aria-hidden="true">
        <path d="M2 23C22 23 14 2 32 6S35 25 52 21" stroke="currentColor"
          strokeWidth="1.5" strokeLinecap="round" strokeDasharray="1 4" />
        <PawPrint x="3" y="0" width="13" height="13" transform="rotate(32 10 7)" fill="currentColor" />
        <PawPrint x="24" y="13" width="11" height="11" transform="rotate(91 30 18)" fill="currentColor" />
      </svg>
      Avaa tarinakartta
    </Link>
  );
}
