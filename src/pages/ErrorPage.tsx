import { isRouteErrorResponse, Link, useRouteError } from "react-router";

const ErrorPage = ({ notFound: isNotFoundRoute = false }: { notFound?: boolean }) => {
  const error = useRouteError();
  const notFound =
    isNotFoundRoute || (isRouteErrorResponse(error) && error.status === 404);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center">
      <title>{notFound ? "Page not found | Shop" : "Error | Shop"}</title>
      <h1 className="text-2xl font-semibold">
        {notFound ? "Page not found" : "Something went wrong"}
      </h1>
      <p className="text-gray-600">
        {notFound
          ? "The page you're looking for doesn't exist."
          : "An unexpected error occurred. Please try again."}
      </p>
      <Link
        to="/products"
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Back to products
      </Link>
    </div>
  );
};

export default ErrorPage;
