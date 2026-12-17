import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { handleServerErrors } from "../../../utils/formHandlers";
import { emailRule } from "../../../utils/validationRules";
import { NavLink, useNavigate } from "react-router";
import AuthCard from "../../../features/auth/AuthCard";
import FormField from "../../../components/ui/FormField";
import PageTitle from "../../../components/ui/PageTitle";
import { authApi } from "../../../api/authApi";
import authStyles from "../AuthShared.module.scss";
import styles from "./VerifyEmailPage.module.scss";

const REQUEST_TIMEOUT_MS = 2000;

const verifyEmailSchema = z.object({
  email: emailRule,
});

type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
  });

  const onSubmit = async (data: VerifyEmailFormValues) => {
    try {
      await authApi.verifyEmail(data, {
        timeout: REQUEST_TIMEOUT_MS,
      });

      navigate("/email-sent");
    } catch (err) {
      handleServerErrors(err, setError);
    }
  };

  return (
    <AuthCard title="Забули пароль?">
      <PageTitle title="Відновлення паролю" />
      <p className={styles.description}>
        Введіть ваш Email, і ми надішлемо вам посилання для відновлення доступу.
      </p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <FormField error={errors.email?.message}>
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

        <button
          type="submit"
          className={authStyles.btnAuth}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Надсилається..." : "Надіслати код"}
        </button>
      </form>

      <NavLink to="/login" className={authStyles.backLink}>
        ← Назад до входу
      </NavLink>
    </AuthCard>
  );
}
