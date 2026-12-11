import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { handleServerErrors } from "../../../utils/formHandlers";
import { emailRule } from "../../../utils/validationRules";
import { NavLink } from "react-router";
import api from "../../../api/client";
import authStyles from "../AuthShared.module.scss";
import styles from "./VerifyEmailPage.module.scss";

const REQUEST_TIMEOUT_MS = 2000;

const verifyEmailSchema = z.object({
  email: emailRule,
});

export default function VerifyEmailPage() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(verifyEmailSchema), // for parsing data between react hook form and zod
  });

  const onSubmit = async (data) => {
    try {
      await api.post("/auth/verify-email", data, {
        timeout: REQUEST_TIMEOUT_MS,
      });

      window.location.assign("/email-sent");
    } catch (err) {
      handleServerErrors(err, setError);
    }
  };

  return (
    <div className={authStyles.authBody}>
      <div className={authStyles.authCard}>
        <h2 className={authStyles.title}>Забули пароль?</h2>
        <p className={styles.description}>
          Введіть ваш Email, і ми надішлемо вам посилання для відновлення
          доступу.
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-field">
            <input
              type="text"
              className={errors.email ? "error-input" : ""}
              placeholder="example@mail.com"
              {...register("email")}
            />
            {errors.email && (
              <span className="text-danger">{errors.email.message}</span>
            )}
          </div>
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
      </div>
    </div>
  );
}
