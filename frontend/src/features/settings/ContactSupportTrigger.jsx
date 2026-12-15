import { useState } from "react";
import Button from "../../components/ui/Button";
import ContactSupportForm from "./ContactSupportForm";
import styles from "../../pages/SettingsPage.module.scss";

export default function ContactSupportTrigger() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        className={styles.feedbackBtn}
        onClick={() => setIsOpen(true)}
      >
        Написати нам
      </Button>

      {isOpen && (
        <ContactSupportForm isOpen={isOpen} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
