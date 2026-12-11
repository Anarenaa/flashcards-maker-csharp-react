import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Modal } from "../../components/ui/Modal";
import { handleServerErrors } from "../../utils/formHandlers";
import styles from "./ContactSupportForm.module.scss";
import { useMutation } from "@tanstack/react-query";
import { supportApi } from "../../api/supportApi";
import toast from "react-hot-toast";

const REQUEST_TIMEOUT_MS = 2000;

const letterSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1, "Введіть тему листа")
    .max(100, "Забагато символів"),
  message: z
    .string()
    .trim()
    .min(1, "Введіть текст-звернення")
    .max(2000, "Забагато символів"),
});

export default function ContactSupportForm({ isOpen, onClose }) {
  const {
    register,
    reset,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(letterSchema),
  });

  const sendMutation = useMutation({
    mutationFn: (dataForm) =>
      supportApi.sendEmail(dataForm, { timeout: REQUEST_TIMEOUT_MS }),
    onSuccess: () => {
      reset();
      onClose();
      toast.success("Ваш лист успішно надіслано.");
    },
    onError: (err) => {
      handleServerErrors(err, setError);
      toast.error("Лист не вдалося надіслати");
    },
  });

  const onSubmit = async (data) => {
    sendMutation.mutate(data);
  };

  const isLoading = isSubmitting || sendMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton={true}
      isCentered={true}
      size="sm"
    >
      <div className="top-panel">
        <h2 className={styles.title}>Лист до тех. підтримки</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div className="form-field">
          <input
            type="text"
            placeholder="Тема"
            className={errors.subject ? "error-input" : ""}
            {...register("subject")}
          />
          {errors.subject && (
            <span className="text-danger">{errors.subject.message}</span>
          )}
        </div>
        <div className="form-field">
          <textarea
            placeholder="Текст..."
            className={errors.message ? "error-input" : ""}
            {...register("message")}
          />
          {errors.message && (
            <span className="text-danger">{errors.message.message}</span>
          )}
        </div>
        <button type="submit" className="primary-button" disabled={isLoading}>
          {isLoading ? "В процесі відправки..." : "Відправити"}
        </button>
      </form>
    </Modal>
  );
}
