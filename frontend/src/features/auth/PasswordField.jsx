import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import styles from "./PasswordField.module.scss";

export default function PasswordField({
  id,
  placeholder,
  inputClassName = "",
  className = "",
  name,
  register,
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false);
  const combinedClass = `${inputClassName} ${className}`.trim();

  return (
    <div className={styles.container}>
      <input
        id={id}
        type={showPassword ? "text" : "password"}
        placeholder={placeholder}
        className={combinedClass || undefined}
        {...(register ? register(name) : {})}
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
