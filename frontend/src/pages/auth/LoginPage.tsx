import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { userNameOrEmailRule, passwordRule } from "../../utils/validationRules";
import { useSearchParams, Link } from "react-router";
import {
  useGoogleAuthError,
  type GoogleAuthErrorPayload,
} from "../../hooks/useGoogleAuthError";
import { useAuthActions } from "../../hooks/useAuthActions";
import { handleServerErrors } from "../../utils/formHandlers";
import AuthCard from "../../features/auth/AuthCard";
import GoogleLoginButton from "../../features/auth/GoogleLoginButton";
import PasswordField from "../../features/auth/PasswordField";
import FormField from "../../components/ui/FormField";
import PageTitle from "../../components/ui/PageTitle";
import { authApi } from "../../api/authApi";
import authStyles from "./AuthShared.module.scss";
import styles from "./LoginPage.module.scss";

const loginSchema = z.object({
  userNameOrEmail: userNameOrEmailRule,
  password: passwordRule,
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("returnUrl") || "";
  const { completeAuth } = useAuthActions();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const handleGoogleError = useCallback(
    ({ global }: GoogleAuthErrorPayload) => {
      setError("root", { message: global });
    },
    [setError],
  );

  useGoogleAuthError(returnUrl, handleGoogleError);

  const onSubmit = async (data: LoginFormValues) => {
    try {
      await authApi.login(data, returnUrl);
      completeAuth(returnUrl);
    } catch (err) {
      handleServerErrors(err, setError);
    }
  };

  return (
    <AuthCard title="Вхід">
      <PageTitle title="Вхід" />
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormField error={errors.userNameOrEmail?.message}>
          <FormField.Label>Нікнейм або email</FormField.Label>
          <FormField.Control>
            <input
              type="text"
              autoComplete="username"
              placeholder="Введіть нікнейм або email"
              {...register("userNameOrEmail")}
            />
          </FormField.Control>
          <FormField.Error />
        </FormField>

        <FormField error={errors.password?.message}>
          <FormField.Label>Пароль</FormField.Label>
          <FormField.Control>
            <PasswordField
              name="password"
              autoComplete="current-password"
              placeholder="Введіть пароль"
              register={register}
            />
          </FormField.Control>
          <FormField.Error />
          <Link to="/verify-email" className={styles.linkResetPassword}>
            Забули пароль?
          </Link>
        </FormField>

        <button
          type="submit"
          className={authStyles.btnAuth}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Вхід..." : "Увійти"}
        </button>
      </form>

      <div className={authStyles.separator}>або</div>

      <GoogleLoginButton returnUrl={returnUrl} />

      <div className={authStyles.authFooter}>
        Ще не маєте акаунта? <Link to="/register">Зареєструватися</Link>
      </div>
    </AuthCard>
  );
}
