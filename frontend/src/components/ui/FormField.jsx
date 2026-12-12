import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useId,
} from "react";
import styles from "./FormField.module.scss";

const FormFieldContext = createContext(null);

function useFormFieldContext() {
  const ctx = useContext(FormFieldContext);
  if (!ctx) {
    throw new Error("FormField subcomponents must be used within <FormField>");
  }
  return ctx;
}

export default function FormField({
  id: idProp,
  error,
  className = "",
  children,
}) {
  const generatedId = useId();
  const id = idProp || generatedId;
  const errorId = `${id}-error`;

  return (
    <FormFieldContext.Provider value={{ id, errorId, error }}>
      <div className={`form-field ${styles.field} ${className}`.trim()}>
        {children}
      </div>
    </FormFieldContext.Provider>
  );
}

function Label({ required = false, className = "", children }) {
  const { id } = useFormFieldContext();

  return (
    <label htmlFor={id} className={`${styles.label} ${className}`.trim()}>
      {children}
      {required && (
        <span className={styles.required} aria-hidden="true">
          {" "}
          *
        </span>
      )}
    </label>
  );
}

function Control({ children }) {
  const { id, errorId, error } = useFormFieldContext();

  if (!isValidElement(children)) {
    return children;
  }

  const existingClass = children.props.className || "";
  const errorClass = error ? "error-input" : "";
  const combinedClass = `${existingClass} ${errorClass}`.trim();

  return cloneElement(children, {
    id: children.props.id || id,
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": error ? errorId : children.props["aria-describedby"],
    className: combinedClass || undefined,
  });
}

function ErrorMessage({ className = "" }) {
  const { error, errorId } = useFormFieldContext();

  if (!error) return null;

  return (
    <span
      id={errorId}
      role="alert"
      className={`text-danger ${styles.error} ${className}`.trim()}
    >
      {error}
    </span>
  );
}

FormField.Label = Label;
FormField.Control = Control;
FormField.Error = ErrorMessage;
