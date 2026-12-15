import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

interface ServerErrorPayload {
  errors?: Record<string, unknown>;
  [key: string]: unknown;
}

export const handleServerErrors = <T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
): void => {
  const axiosError = err as AxiosError<ServerErrorPayload> | undefined;
  const data = axiosError?.response?.data;

  if (data && typeof data === "object") {
    const backendErrors =
      data.errors && typeof data.errors === "object"
        ? data.errors
        : (data as Record<string, unknown>);

    Object.keys(backendErrors).forEach((key) => {
      const value = backendErrors[key];
      // Ignore non-field responses like { message: "..." } (e.g. 503)
      if (!Array.isArray(value) || value.length === 0) return;

      const firstMessage = String(value[0]);

      if (key.toLowerCase() === "global") {
        toast.error(firstMessage, { className: "toast-error" });
      } else {
        const fieldName = (key.charAt(0).toLowerCase() +
          key.slice(1)) as Path<T>;
        setError(fieldName, { message: firstMessage });
      }
    });
  }
};
