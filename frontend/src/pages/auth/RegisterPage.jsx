import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  userNameRule,
  emailRule,
  passwordRule,
  confirmPasswordRule,
  withConfirmPassword,
} from "../../utils/validationRules";
import { useSearchParams, useNavigate, Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useGoogleAuthError } from "../../hooks/useGoogleAuthError";
import { handleServerErrors } from "../../utils/formHandlers";
import GoogleLoginButton from "../../features/auth/GoogleLoginButton";
import PasswordField from "../../features/auth/PasswordField";
import { authApi } from "../../api/authApi";
import { queryKeys } from "../../api/queryKeys";
import authStyles from "./AuthShared.module.scss";
import styles from "./RegisterPage.module.scss";

const registerSchema = withConfirmPassword(
  z.object({
    userName: userNameRule,
    email: emailRule,
    password: passwordRule,
    confirmPassword: confirmPasswordRule,
  }),
);

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("returnUrl") || "";
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  useGoogleAuthError(returnUrl, setError);

  const onSubmit = async (data) => {
    try {
      await authApi.register(data);
      queryClient.setQueryData(queryKeys.auth.me, true);
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me });

      navigate("/main", { replace: true });
    } catch (err) {
      handleServerErrors(err, setError);
    }
  };

  return (
    <div className={authStyles.authBody}>
      <div className={authStyles.authCard}>
        <h2 className={authStyles.title}>Реєстрація</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-field">
            <input
              placeholder="Вигадайте нікнейм"
              className={errors.userName ? "error-input" : ""}
              type="text"
              {...register("userName")}
            />
            {errors.userName && (
              <span className="text-danger">{errors.userName.message}</span>
            )}
          </div>

          <div className="form-field">
            <input
              type="text"
              placeholder="example@mail.com"
              className={errors.email ? "error-input" : ""}
              {...register("email")}
            />
            {errors.email && (
              <span className="text-danger">{errors.email.message}</span>
            )}
          </div>

          <hr className={styles.divider} />

          <div className="form-field">
            <PasswordField
              placeholder="Пароль"
              inputClassName={errors.password ? "error-input" : ""}
              name="password"
              register={register}
            />
            {errors.password && (
              <span className="text-danger">{errors.password.message}</span>
            )}
          </div>

          <div className="form-field">
            <PasswordField
              placeholder="Повторіть пароль"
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
            {isSubmitting ? "Реєстрація..." : "Зареєструватися"}
          </button>
        </form>

        <div className={authStyles.separator}>або</div>

        <GoogleLoginButton returnUrl={returnUrl} />

        <div className={authStyles.authFooter}>
          Вже маєте акаунт? <Link to="/login">Увійти</Link>
        </div>
      </div>
    </div>
  );
}
