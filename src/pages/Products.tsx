import { useEffect, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router";
import { PackageSearch } from "lucide-react";
import Sidebar from "../components/Sidebar";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import ErrorMessage from "../components/ErrorMessage";
import { getCachedProducts, getErrorMessage, getProducts } from "../api";
import { formatCategory } from "../utils";
import type { LayoutContext, Product } from "../types";

const PAGE_SIZE = 8;
const gridClass =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

const toNumber = (value: string | null) =>
  value === null || value.trim() === "" || isNaN(Number(value)) ? null : Number(value);

const Products = () => {
  const { filtersOpen, setFiltersOpen } = useOutletContext<LayoutContext>();

  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") ?? "";
  const category = searchParams.get("category");
  const minPrice = toNumber(searchParams.get("min"));
  const maxPrice = toNumber(searchParams.get("max"));
  const selectedBrands = searchParams.getAll("brand");
  const pageParam = Math.max(1, Math.floor(toNumber(searchParams.get("page")) ?? 1));

  const updateParams = (changes: Record<string, string | string[] | null>) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(changes)) {
        params.delete(key);
        if (Array.isArray(value)) value.forEach((v) => params.append(key, v));
        else if (value !== null) params.set(key, value);
      }
      if (!("page" in changes)) params.delete("page");
      return params;
    });
  };

  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${category}-${retryCount}`;
  const [result, setResult] = useState<{
    key: string;
    products: Product[];
    error: string;
  } | null>(null);

  useEffect(() => {
    let ignore = false;
    getProducts(category)
      .then((data) => {
        if (!ignore) setResult({ key: requestKey, products: data.products, error: "" });
      })
      .catch((err) => {
        if (!ignore) setResult({ key: requestKey, products: [], error: getErrorMessage(err) });
      });
    return () => {
      ignore = true;
    };
  }, [category, requestKey]);

  const current = result?.key === requestKey ? result : null;
  const cached = getCachedProducts(category);
  const loading = !current && !cached;
  const products = current?.products ?? cached?.products ?? [];
  const error = current?.error ?? "";

  const brands = [
    ...new Set(products.map((p) => p.brand).filter((b): b is string => !!b)),
  ].sort((a, b) => a.localeCompare(b));

  const query = search.toLowerCase();
  const filtered = products.filter((p) => {
    const matchesSearch =
      !query ||
      p.title.toLowerCase().includes(query) ||
      !!p.brand?.toLowerCase().includes(query);
    const matchesMin = minPrice === null || p.price >= minPrice;
    const matchesMax = maxPrice === null || p.price <= maxPrice;
    const matchesBrand =
      selectedBrands.length === 0 || selectedBrands.includes(p.brand ?? "");
    return matchesSearch && matchesMin && matchesMax && matchesBrand;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(pageParam, totalPages);
  const pageProducts = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = first + pageProducts.length - 1;

  const hasFilters =
    search !== "" ||
    category !== null ||
    minPrice !== null ||
    maxPrice !== null ||
    selectedBrands.length > 0;

  const toggleBrand = (brand: string) =>
    updateParams({
      brand: selectedBrands.includes(brand)
        ? selectedBrands.filter((b) => b !== brand)
        : [...selectedBrands, brand],
    });

  const clearFilters = () => setSearchParams({});

  const heading = search
    ? `Results for "${search}"`
    : category
      ? formatCategory(category)
      : "All products";

  return (
    <>
      <title>{`${heading} | Shop`}</title>
      <div className="mx-auto flex max-w-7xl">
        <aside
          className={`${filtersOpen ? "fixed inset-x-0 top-14 bottom-0 z-20" : "hidden"} bg-white md:sticky md:top-14 md:z-0 md:block md:h-[calc(100vh-3.5rem)] md:w-64 md:shrink-0 md:self-start md:border-r md:border-gray-200`}
        >
          <Sidebar
            category={category}
            minPrice={minPrice}
            maxPrice={maxPrice}
            brands={brands}
            selectedBrands={selectedBrands}
            loading={loading}
            resultCount={filtered.length}
            hasFilters={hasFilters}
            onCategoryChange={(c) => updateParams({ category: c, brand: null })}
            onPriceChange={(min, max) =>
              updateParams({
                min: min === null ? null : String(min),
                max: max === null ? null : String(max),
              })
            }
            onBrandToggle={toggleBrand}
            onClear={clearFilters}
            onClose={() => setFiltersOpen(false)}
          />
        </aside>

        <section className="min-w-0 flex-1 p-4 md:p-6">
          <div className="mb-4">
            <h1 className="text-xl font-semibold">{heading}</h1>
            {!loading && !error && filtered.length > 0 && (
              <p className="text-sm text-gray-500">
                Showing {first}–{last} of {filtered.length} products
              </p>
            )}
          </div>

          {loading ? (
            <div className={gridClass}>
              {Array.from({ length: PAGE_SIZE }, (_, i) => (
                <div
                  key={i}
                  className="animate-pulse overflow-hidden rounded-lg border border-gray-200 bg-white"
                >
                  <div className="aspect-square bg-gray-200" />
                  <div className="space-y-2 border-t border-gray-100 p-3">
                    <div className="h-5 w-3/4 rounded bg-gray-200" />
                    <div className="h-7 w-1/2 rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorMessage
              title="Couldn't load products"
              message={error}
              onRetry={() => setRetryCount((c) => c + 1)}
            />
          ) : pageProducts.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
              <PackageSearch className="text-gray-400" size={40} />
              <p className="font-medium">No products match your filters.</p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className={gridClass}>
                {pageProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={(p) => updateParams({ page: p > 1 ? String(p) : null })}
              />
            </>
          )}
        </section>
      </div>
    </>
  );
};

export default Products;
