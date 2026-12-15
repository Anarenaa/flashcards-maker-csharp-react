import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { FieldValues, Path, UseFormRegister } from "react-hook-form";
import styles from "./PasswordField.module.scss";

export interface PasswordFieldProps<
  TFieldValues extends FieldValues = FieldValues,
> extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "name"> {
  inputClassName?: string;
  name?: Path<TFieldValues>;
  register?: UseFormRegister<TFieldValues>;
}

export default function PasswordField<
  TFieldValues extends FieldValues = FieldValues,
>({
  id,
  placeholder,
  inputClassName = "",
  className = "",
  name,
  register,
  ...rest
}: PasswordFieldProps<TFieldValues>) {
  const [showPassword, setShowPassword] = useState(false);
  const combinedClass = `${inputClassName} ${className}`.trim();

  return (
    <div className={styles.container}>
      <input
        id={id}
        type={showPassword ? "text" : "password"}
        placeholder={placeholder}
        className={combinedClass || undefined}
        {...(register && name ? register(name) : {})}
        {...rest}
      />

      <button
        type="button"
        className={styles.toggleBtn}
        aria-label={showPassword ? "Приховати пароль" : "Показати пароль"}
        onClick={() => setShowPassword((prev) => !prev)}
      >
        {showPassword ? (
          <EyeOff size={20} aria-hidden="true" />
        ) : (
          <Eye size={20} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
