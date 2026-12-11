import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import styles from "./PasswordField.module.scss";

export default function PasswordField({
  placeholder,
  inputClassName,
  name,
  register,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={styles.container}>
      <input
        type={showPassword ? "text" : "password"}
        placeholder={placeholder}
        className={inputClassName}
        // name, value and onChange into register
        {...(register ? register(name) : {})}
      />

      <span
        className={styles.toggleBtn}
        role="button"
        aria-label={showPassword ? "Приховати пароль" : "Показати пароль"}
        onClick={() => setShowPassword(!showPassword)}
      >
        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
      </span>
    </div>
  );
}
