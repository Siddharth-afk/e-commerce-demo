import { useEffect, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { getCategories } from "../api";
import type { Category } from "../types";

interface SidebarProps {
  category: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  brands: string[];
  selectedBrands: string[];
  loading: boolean;
  resultCount: number;
  hasFilters: boolean;
  onCategoryChange: (category: string | null) => void;
  onPriceChange: (min: number | null, max: number | null) => void;
  onBrandToggle: (brand: string) => void;
  onClear: () => void;
  onClose: () => void;
}

const optionClass =
  "flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 text-sm hover:bg-gray-100";
const inputClass =
  "w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30";

const Sidebar = (props: SidebarProps) => {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [categoriesError, setCategoriesError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    getCategories()
      .then((data) => {
        if (!ignore) setCategories(data);
      })
      .catch(() => {
        if (!ignore) setCategoriesError(true);
      });
    return () => {
      ignore = true;
    };
  }, [retryCount]);

  const retryCategories = () => {
    setCategoriesError(false);
    setRetryCount((count) => count + 1);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <SlidersHorizontal size={16} /> Filters
        </h2>
        <div className="flex items-center gap-3">
          {props.hasFilters && (
            <button
              type="button"
              onClick={props.onClear}
              className="text-sm text-blue-600 hover:underline"
            >
              Clear all
            </button>
          )}
          <button
            type="button"
            onClick={props.onClose}
            aria-label="Close filters"
            className="md:hidden"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Category</legend>
          {categoriesError ? (
            <p className="text-sm text-red-600">
              Couldn't load categories.{" "}
              <button type="button" onClick={retryCategories} className="underline">
                Retry
              </button>
            </p>
          ) : !categories ? (
            <p className="text-sm text-gray-500">Loading categories…</p>
          ) : (
            <div className="max-h-60 space-y-0.5 overflow-y-auto pr-1">
              <label className={optionClass}>
                <input
                  type="radio"
                  name="category"
                  checked={props.category === null}
                  onChange={() => props.onCategoryChange(null)}
                  className="accent-blue-600"
                />
                All categories
              </label>
              {categories.map((c) => (
                <label key={c.slug} className={optionClass}>
                  <input
                    type="radio"
                    name="category"
                    checked={props.category === c.slug}
                    onChange={() => props.onCategoryChange(c.slug)}
                    className="accent-blue-600"
                  />
                  {c.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <PriceRange
          key={`${props.minPrice}-${props.maxPrice}`}
          min={props.minPrice}
          max={props.maxPrice}
          onApply={props.onPriceChange}
        />

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">
            Brand
            {props.selectedBrands.length > 0 && (
              <span className="ml-1 font-normal text-gray-500">
                ({props.selectedBrands.length} selected)
              </span>
            )}
          </legend>
          {props.loading ? (
            <p className="text-sm text-gray-500">Loading brands…</p>
          ) : props.brands.length === 0 ? (
            <p className="text-sm text-gray-500">No brands for this selection.</p>
          ) : (
            <div className="max-h-60 space-y-0.5 overflow-y-auto pr-1">
              {props.brands.map((brand) => (
                <label key={brand} className={optionClass}>
                  <input
                    type="checkbox"
                    checked={props.selectedBrands.includes(brand)}
                    onChange={() => props.onBrandToggle(brand)}
                    className="accent-blue-600"
                  />
                  {brand}
                </label>
              ))}
            </div>
          )}
        </fieldset>
      </div>

      <div className="border-t border-gray-200 p-3 md:hidden">
        <button
          type="button"
          onClick={props.onClose}
          className="w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          {props.loading ? "Show results" : `Show ${props.resultCount} results`}
        </button>
      </div>
    </div>
  );
};

interface PriceRangeProps {
  min: number | null;
  max: number | null;
  onApply: (min: number | null, max: number | null) => void;
}

const PriceRange = ({ min, max, onApply }: PriceRangeProps) => {
  const [minText, setMinText] = useState(min === null ? "" : String(min));
  const [maxText, setMaxText] = useState(max === null ? "" : String(max));

  const minValue = minText.trim() === "" ? null : Number(minText);
  const maxValue = maxText.trim() === "" ? null : Number(maxText);

  let error = "";
  const isInvalid = (n: number | null) => n !== null && (isNaN(n) || n < 0);
  if (isInvalid(minValue) || isInvalid(maxValue)) {
    error = "Enter a price of 0 or more.";
  } else if (minValue !== null && maxValue !== null && minValue > maxValue) {
    error = "Min price can't be more than max price.";
  }
  const unchanged = minValue === min && maxValue === max;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!error) onApply(minValue, maxValue);
      }}
    >
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">Price range ($)</legend>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            aria-label="Minimum price"
            value={minText}
            onChange={(e) => setMinText(e.target.value)}
            className={inputClass}
          />
          <input
            type="number"
            min={0}
            placeholder="Max"
            aria-label="Maximum price"
            value={maxText}
            onChange={(e) => setMaxText(e.target.value)}
            className={inputClass}
          />
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={error !== "" || unchanged}
            className="flex-1 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Apply
          </button>
          {(min !== null || max !== null) && (
            <button
              type="button"
              onClick={() => onApply(null, null)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              Clear
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
};

export default Sidebar;
