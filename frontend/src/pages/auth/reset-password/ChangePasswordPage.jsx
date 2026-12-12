import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  confirmPasswordRule,
  passwordRule,
} from "../../../utils/validationRules";
import { NavLink, useSearchParams, useNavigate, Navigate } from "react-router";
import { handleServerErrors } from "../../../utils/formHandlers";
import PasswordField from "../../../features/auth/PasswordField";
import { authApi } from "../../../api/authApi";
import authStyles from "../AuthShared.module.scss";

const changePasswordSchema = z
  .object({
    newPassword: passwordRule,
    confirmPassword: confirmPasswordRule,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Паролі не збігаються",
    path: ["confirmPassword"],
  });

export default function ChangePasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
  });

  if (!email || !token) {
    return <Navigate to="/login" replace />;
  }

  const onSubmit = async (data) => {
    try {
      const requestBody = {
        email: email,
        token: token,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      };

      await authApi.changePassword(requestBody);

      navigate("/login", { replace: true });
    } catch (err) {
      handleServerErrors(err, setError);
    }
  };

  return (
    <div className={authStyles.authBody}>
      <div className={authStyles.authCard}>
        <h2 className={authStyles.title}>Новий пароль</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          <input type="hidden" />
          <div className="text-danger"></div>
          <div className="form-field">
            <input value={email} readOnly />
          </div>
          <div className="form-field">
            <PasswordField
              placeholder="Новий пароль"
              inputClassName={errors.newPassword ? "error-input" : ""}
              name="newPassword"
              register={register}
            />
            {errors.newPassword && (
              <span className="text-danger">{errors.newPassword.message}</span>
            )}
          </div>
          <div className="form-field">
            <PasswordField
              placeholder="Підтвердження паролю"
              inputClassName={errors.confirmPassword ? "error-input" : ""}
              name="confirmPassword"
              register={register}
            />
            {errors.confirmPassword && (
              <span className="text-danger">
                {errors.confirmPassword.message}
              </span>
            )}
          </div>
          <button
            type="submit"
            className={authStyles.btnAuth}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Оновлення..." : "Оновити пароль"}
          </button>
        </form>
        <NavLink to="/login" className={authStyles.backLink}>
          ← Скасувати та повернутися
        </NavLink>
      </div>
    </div>
  );
}
