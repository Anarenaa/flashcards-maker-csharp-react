import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Modal } from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import FormField from "../../components/ui/FormField";
import { handleServerErrors } from "../../utils/formHandlers";
import { supportApi } from "../../api/supportApi";
import styles from "./ContactSupportForm.module.scss";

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

type ContactSupportFormValues = z.infer<typeof letterSchema>;

export interface ContactSupportFormProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactSupportForm({
  isOpen,
  onClose,
}: ContactSupportFormProps) {
  const {
    register,
    reset,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactSupportFormValues>({
    resolver: zodResolver(letterSchema),
  });

  const sendMutation = useMutation({
    mutationFn: (dataForm: ContactSupportFormValues) =>
      supportApi.sendEmail(dataForm, { timeout: REQUEST_TIMEOUT_MS }),
    onSuccess: () => {
      reset();
      onClose();
      toast.success("Ваш лист успішно надіслано.");
    },
    onError: (err: unknown) => {
      handleServerErrors(err, setError);
      toast.error("Лист не вдалося надіслати");
    },
  });

  const onSubmit = async (data: ContactSupportFormValues) => {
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
      <Modal.Header>
        <h2 className={styles.title}>Лист до тех. підтримки</h2>
      </Modal.Header>

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <FormField error={errors.subject?.message}>
          <FormField.Label>Тема</FormField.Label>
          <FormField.Control>
            <input
              type="text"
              data-autofocus
              placeholder="Коротко опишіть тему звернення"
              {...register("subject")}
            />
          </FormField.Control>
          <FormField.Error />
        </FormField>

        <FormField error={errors.message?.message}>
          <FormField.Label>Текст</FormField.Label>
          <FormField.Control>
            <textarea
              placeholder="Опишіть вашу проблему або пропозицію..."
              {...register("message")}
            />
          </FormField.Control>
          <FormField.Error />
        </FormField>

        <Button type="submit" variant="primary" disabled={isLoading}>
          {isLoading ? "В процесі відправки..." : "Відправити"}
        </Button>
      </form>
    </Modal>
  );
}
