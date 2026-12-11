import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import Rating from "../components/Rating";
import ErrorMessage from "../components/ErrorMessage";
import { getErrorMessage, getProduct, isNotFound } from "../api";
import { formatCategory, formatPrice } from "../utils";
import type { Product } from "../types";

const ProductDetails = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${id}-${retryCount}`;
  const [result, setResult] = useState<{
    key: string;
    product: Product | null;
    error: string;
    notFound: boolean;
  } | null>(null);

  useEffect(() => {
    let ignore = false;
    getProduct(id)
      .then((product) => {
        if (!ignore) setResult({ key: requestKey, product, error: "", notFound: false });
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            key: requestKey,
            product: null,
            error: getErrorMessage(err),
            notFound: isNotFound(err),
          });
        }
      });
    return () => {
      ignore = true;
    };
  }, [id, requestKey]);

  const loading = result?.key !== requestKey;

  const goBack = () => {
    if (location.state?.fromListing) navigate(-1);
    else navigate("/products");
  };

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-6">
      <button
        type="button"
        onClick={goBack}
        className="mb-4 inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm hover:bg-gray-50"
      >
        <ArrowLeft size={16} /> Back
      </button>

      {loading || !result ? (
        <div className="grid animate-pulse gap-8 rounded-lg border border-gray-200 bg-white p-4 md:grid-cols-2 md:p-8">
          <div className="aspect-square rounded-lg bg-gray-200" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 rounded bg-gray-200" />
            <div className="h-7 w-1/3 rounded bg-gray-200" />
            <div className="h-4 w-1/2 rounded bg-gray-200" />
            <div className="h-24 rounded bg-gray-200" />
          </div>
        </div>
      ) : result.notFound ? (
        <ErrorMessage
          title="Product not found"
          message="This product doesn't exist or is no longer available."
        />
      ) : result.error || !result.product ? (
        <ErrorMessage
          title="Couldn't load this product"
          message={result.error}
          onRetry={() => setRetryCount((c) => c + 1)}
        />
      ) : (
        <ProductInfo key={result.product.id} product={result.product} />
      )}
    </div>
  );
};

const ProductInfo = ({ product }: { product: Product }) => {
  const images = product.images.length > 0 ? product.images : [product.thumbnail];
  const [activeImage, setActiveImage] = useState(0);

  return (
    <div className="grid gap-8 rounded-lg border border-gray-200 bg-white p-4 md:grid-cols-2 md:p-8">
      <title>{`${product.title} | Shop`}</title>

      <div>
        <div className="flex aspect-square items-center justify-center rounded-lg bg-gray-50 p-6">
          <img
            src={images[activeImage]}
            alt={product.title}
            className="h-full w-full object-contain"
          />
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {images.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveImage(i)}
                aria-label={`Show image ${i + 1}`}
                className={`h-16 w-16 shrink-0 rounded-md border-2 bg-gray-50 p-1 ${
                  i === activeImage
                    ? "border-blue-600"
                    : "border-transparent hover:border-gray-300"
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-2xl font-semibold">{product.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-bold">{formatPrice(product.price)}</span>
            {product.discountPercentage > 0 && (
              <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                {Math.round(product.discountPercentage)}% off
              </span>
            )}
            <Rating value={product.rating} size={18} />
          </div>
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="font-medium">Brand</dt>
          <dd>{product.brand ?? "—"}</dd>
          <dt className="font-medium">Category</dt>
          <dd>
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="text-blue-600 hover:underline"
            >
              {formatCategory(product.category)}
            </Link>
          </dd>
          <dt className="font-medium">Availability</dt>
          <dd>{product.stock > 0 ? `In stock (${product.stock})` : "Out of stock"}</dd>
        </dl>

        <section className="border-t border-gray-200 pt-4">
          <h2 className="mb-2 font-semibold">Description</h2>
          <p className="text-sm leading-relaxed text-gray-700">{product.description}</p>
        </section>

        {product.reviews && product.reviews.length > 0 && (
          <section className="border-t border-gray-200 pt-4">
            <h2 className="mb-3 font-semibold">Reviews ({product.reviews.length})</h2>
            <ul className="space-y-4">
              {product.reviews.map((review, i) => (
                <li key={i}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-sm font-medium">{review.reviewerName}</span>
                    <Rating value={review.rating} />
                    <span className="text-xs text-gray-500">
                      {new Date(review.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-700">{review.comment}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
