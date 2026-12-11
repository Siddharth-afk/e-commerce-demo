import { Link } from "react-router";
import Rating from "./Rating";
import { formatPrice } from "../utils";
import type { Product } from "../types";

const ProductCard = ({ product }: { product: Product }) => (
  <Link
    to={`/product/${product.id}`}
    state={{ fromListing: true }}
    className="group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
  >
    <div className="flex aspect-square items-center justify-center bg-gray-50 p-4">
      <img
        src={product.thumbnail}
        alt={product.title}
        loading="lazy"
        className="h-full w-full object-contain transition-transform group-hover:scale-105"
      />
    </div>
    <div className="flex flex-1 flex-col gap-2 border-t border-gray-100 p-3">
      <h2 className="truncate font-medium" title={product.title}>
        {product.title}
      </h2>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="text-lg font-semibold">
          {formatPrice(product.price)}
        </span>
        <Rating value={product.rating} />
      </div>
    </div>
  </Link>
);

export default ProductCard;
