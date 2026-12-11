import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { userNameOrEmailRule, passwordRule } from "../../utils/validationRules";
import { useSearchParams, Link } from "react-router";
import { useGoogleAuthError } from "../../hooks/useGoogleAuthError";
import { handleServerErrors } from "../../utils/formHandlers";
import GoogleLoginButton from "../../features/auth/GoogleLoginButton";
import PasswordField from "../../features/auth/PasswordField";
import api from "../../api/client";
import authStyles from "./AuthShared.module.scss";
import styles from "./LoginPage.module.scss";

const loginSchema = z.object({
  userNameOrEmail: userNameOrEmailRule,
  password: passwordRule,
});

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("returnUrl") || "";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema), // for parsing data between react hook form and zod
  });

  useGoogleAuthError(returnUrl, setError);

  const onSubmit = async (data) => {
    try {
      const url = returnUrl
        ? `/auth/login?returnUrl=${encodeURIComponent(returnUrl)}`
        : "/auth/login";
      await api.post(url, data);

      window.location.assign(returnUrl || "/main");
    } catch (err) {
      handleServerErrors(err, setError);
    }
  };

  return (
    <div className={authStyles.authBody}>
      <div className={authStyles.authCard}>
        <h2 className={authStyles.title}>Вхід</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-field">
            <input
              type="text"
              placeholder="Введіть нікнейм або email"
              className={errors.userNameOrEmail ? "error-input" : ""}
              {...register("userNameOrEmail")}
            />
            {errors.userNameOrEmail && (
              <span className="text-danger">
                {errors.userNameOrEmail.message}
              </span>
            )}
          </div>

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
            <Link to="/verify-email" className={styles.linkResetPassword}>
              Забули пароль?
            </Link>
          </div>

          <button
            type="submit"
            className={authStyles.btnAuth}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Вхід..." : "Увійти"}
          </button>
        </form>

        <div className={authStyles.separator}>або</div>

        <GoogleLoginButton />

        <div className={authStyles.authFooter}>
          Ще не маєте акаунта? <Link to="/register">Зареєструватися</Link>
        </div>
      </div>
    </div>
  );
}
