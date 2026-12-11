import { TriangleAlert } from "lucide-react";

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

const ErrorMessage = ({
  title = "Something went wrong",
  message,
  onRetry,
}: ErrorMessageProps) => (
  <div
    role="alert"
    className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-8 text-center"
  >
    <TriangleAlert className="text-red-500" aria-hidden />
    <h2 className="font-semibold">{title}</h2>
    <p className="text-sm text-gray-600">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Try again
      </button>
    )}
  </div>
);

export default ErrorMessage;
