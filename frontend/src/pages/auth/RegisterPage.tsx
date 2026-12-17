import { useCallback } from "react";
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
import styles from "./RegisterPage.module.scss";

const registerSchema = withConfirmPassword(
  z.object({
    userName: userNameRule,
    email: emailRule,
    password: passwordRule,
    confirmPassword: confirmPasswordRule,
  }),
);

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("returnUrl") || "";
  const { completeAuth } = useAuthActions();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const handleGoogleError = useCallback(
    ({ global }: GoogleAuthErrorPayload) => {
      setError("root", { message: global });
    },
    [setError],
  );

  useGoogleAuthError(returnUrl, handleGoogleError);

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      await authApi.register(data);
      completeAuth();
    } catch (err) {
      handleServerErrors(err, setError);
    }
  };

  return (
    <AuthCard title="Реєстрація" cardClassName={styles.registerCard}>
      <PageTitle title="Реєстрація" />
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className={styles.fieldsGrid}>
          <FormField
            className={styles.usernameField}
            error={errors.userName?.message}
          >
            <FormField.Label>Нікнейм</FormField.Label>
            <FormField.Control>
              <input
                type="text"
                autoComplete="username"
                placeholder="Вигадайте нікнейм"
                {...register("userName")}
              />
            </FormField.Control>
            <FormField.Error />
          </FormField>

          <FormField
            className={styles.emailField}
            error={errors.email?.message}
          >
            <FormField.Label>Email</FormField.Label>
            <FormField.Control>
              <input
                type="text"
                autoComplete="email"
                placeholder="example@mail.com"
                {...register("email")}
              />
            </FormField.Control>
            <FormField.Error />
          </FormField>

          <FormField
            className={styles.passwordField}
            error={errors.password?.message}
          >
            <FormField.Label>Пароль</FormField.Label>
            <FormField.Control>
              <PasswordField
                name="password"
                autoComplete="new-password"
                placeholder="Мінімум 6 символів"
                register={register}
              />
            </FormField.Control>
            <FormField.Error />
          </FormField>

          <FormField
            className={styles.confirmPasswordField}
            error={errors.confirmPassword?.message}
          >
            <FormField.Label>Підтвердження паролю</FormField.Label>
            <FormField.Control>
              <PasswordField
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Повторіть пароль"
                register={register}
              />
            </FormField.Control>
            <FormField.Error />
          </FormField>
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
    </AuthCard>
  );
}
