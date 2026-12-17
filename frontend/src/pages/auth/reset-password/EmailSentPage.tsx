import { NavLink } from "react-router";
import { SendIcon } from "lucide-react";
import PageTitle from "../../../components/ui/PageTitle";
import authStyles from "../AuthShared.module.scss";
import styles from "./EmailSentPage.module.scss";

export default function EmailSentPage() {
  return (
    <div className={authStyles.authBody}>
      <PageTitle title="Лист надіслано" />
      <div className={styles.statusCard}>
        <div className={styles.iconBox}>
          <SendIcon className={`icon ${styles.sendIcon}`} />
        </div>

        <h2>Готово!</h2>

        <p>
          Ми надіслали інструкції для відновлення пароля на вашу пошту.
          <br />
          Будь ласка, перевірте скриньку.
        </p>

        <NavLink to="/login" className={authStyles.btnAuth}>
          Повернутися до входу
        </NavLink>
      </div>
    </div>
  );
}
