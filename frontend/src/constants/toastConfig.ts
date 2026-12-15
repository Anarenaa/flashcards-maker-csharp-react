import type { DefaultToastOptions } from "react-hot-toast";

export const toastOptions: DefaultToastOptions = {
  duration: 4000,
  style: {
    background: "var(--color-text)",
    color: "var(--color-text-inverse)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-md)",
    padding: "0.75rem 1rem",
    fontSize: "var(--font-size-sm)",
    fontWeight: "var(--font-weight-medium)",
    boxShadow: "var(--shadow-lg)",
  },
  success: {
    iconTheme: {
      primary: "var(--color-success)",
      secondary: "var(--color-text)",
    },
  },
  error: {
    iconTheme: {
      primary: "var(--color-danger)",
      secondary: "var(--color-text)",
    },
  },
};
