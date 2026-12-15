import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useId,
  type HTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import styles from "./FormField.module.scss";

interface FormFieldContextValue {
  id: string;
  errorId: string;
  error?: string | null;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

function useFormFieldContext(): FormFieldContextValue {
  const ctx = useContext(FormFieldContext);
  if (!ctx) {
    throw new Error("FormField subcomponents must be used within <FormField>");
  }
  return ctx;
}

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  id?: string;
  error?: string | null;
  ref?: Ref<HTMLDivElement>;
}

function FormFieldRoot({
  id: idProp,
  error,
  className = "",
  children,
  ref,
  ...rest
}: FormFieldProps) {
  const generatedId = useId();
  const id = idProp || generatedId;
  const errorId = `${id}-error`;

  return (
    <FormFieldContext.Provider value={{ id, errorId, error }}>
      <div
        ref={ref}
        className={`form-field ${styles.field} ${className}`.trim()}
        {...rest}
      >
        {children}
      </div>
    </FormFieldContext.Provider>
  );
}

export interface FormFieldLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  ref?: Ref<HTMLLabelElement>;
}

function Label({
  required = false,
  className = "",
  children,
  ref,
  ...rest
}: FormFieldLabelProps) {
  const { id } = useFormFieldContext();

  return (
    <label
      ref={ref}
      htmlFor={id}
      className={`${styles.label} ${className}`.trim()}
      {...rest}
    >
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

interface ControlChildProps {
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

export interface FormFieldControlProps {
  children?: ReactNode;
}

function Control({ children }: FormFieldControlProps) {
  const { id, errorId, error } = useFormFieldContext();

  if (!isValidElement<ControlChildProps>(children)) {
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

export interface FormFieldErrorProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
}

function ErrorMessage({ className = "", ref, ...rest }: FormFieldErrorProps) {
  const { error, errorId } = useFormFieldContext();

  if (!error) return null;

  return (
    <span
      ref={ref}
      id={errorId}
      role="alert"
      className={`text-danger ${styles.error} ${className}`.trim()}
      {...rest}
    >
      {error}
    </span>
  );
}

const FormField = Object.assign(FormFieldRoot, {
  Label,
  Control,
  Error: ErrorMessage,
});

export default FormField;
