import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  confirmPasswordRule,
  passwordRule,
} from "../../../utils/validationRules";
import { NavLink, useSearchParams, useNavigate, Navigate } from "react-router";
import { handleServerErrors } from "../../../utils/formHandlers";
import AuthCard from "../../../features/auth/AuthCard";
import PasswordField from "../../../features/auth/PasswordField";
import FormField from "../../../components/ui/FormField";
import PageTitle from "../../../components/ui/PageTitle";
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

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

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
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  if (!email || !token) {
    return <Navigate to="/login" replace />;
  }

  const onSubmit = async (data: ChangePasswordFormValues) => {
    try {
      const requestBody = {
        email,
        token,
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
    <AuthCard title="Новий пароль">
      <PageTitle title="Новий пароль" />
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormField>
          <FormField.Label>Email</FormField.Label>
          <FormField.Control>
            <input value={email} readOnly />
          </FormField.Control>
        </FormField>

        <FormField error={errors.newPassword?.message}>
          <FormField.Label>Новий пароль</FormField.Label>
          <FormField.Control>
            <PasswordField
              name="newPassword"
              autoComplete="new-password"
              placeholder="Введіть новий пароль"
              register={register}
            />
          </FormField.Control>
          <FormField.Error />
        </FormField>

        <FormField error={errors.confirmPassword?.message}>
          <FormField.Label>Підтвердження паролю</FormField.Label>
          <FormField.Control>
            <PasswordField
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Повторіть новий пароль"
              register={register}
            />
          </FormField.Control>
          <FormField.Error />
        </FormField>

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
    </AuthCard>
  );
}
