import { useState } from "react";
import {
  Link,
  Outlet,
  ScrollRestoration,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router";
import { CircleUser, Menu, Search, ShoppingCart } from "lucide-react";
import type { LayoutContext } from "./types";

const Layout = () => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const onListing = useLocation().pathname === "/products";
  const query = onListing ? (searchParams.get("q") ?? "") : "";

  const handleSearch = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    const params = new URLSearchParams(onListing ? searchParams : undefined);
    if (q) params.set("q", q);
    else params.delete("q");
    params.delete("page");
    navigate({ pathname: "/products", search: params.toString() });
  };

  const context: LayoutContext = { filtersOpen, setFiltersOpen };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-30 h-14 bg-slate-800 text-white shadow">
        <div className="mx-auto flex h-full max-w-7xl items-center gap-3 px-4">
          {onListing && (
            <button
              type="button"
              onClick={() => setFiltersOpen(!filtersOpen)}
              aria-label="Toggle filters"
              className="md:hidden"
            >
              <Menu />
            </button>
          )}
          <Link to="/products" className="shrink-0 text-lg font-semibold">
            Shop
          </Link>
          <form
            role="search"
            onSubmit={handleSearch}
            className="mx-auto flex h-9 w-full max-w-xl items-center gap-2 rounded-md bg-white px-3 text-gray-900"
          >
            <Search size={18} className="shrink-0 text-gray-500" />
            <input
              key={query}
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-500"
            />
          </form>
          <div className="hidden items-center gap-3 sm:flex">
            <ShoppingCart />
            <CircleUser />
          </div>
        </div>
      </header>

      <main>
        <Outlet context={context} />
      </main>
      <ScrollRestoration />
    </div>
  );
};

export default Layout;
