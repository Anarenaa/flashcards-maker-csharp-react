import { API_BASE_URL } from "../../api/client";
import styles from "./GoogleLoginButton.module.scss";

export default function GoogleLoginButton({ returnUrl }) {
  const googleUrl = `${API_BASE_URL}/auth/google-login${
    returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ""
  }`;

  return (
    <a href={googleUrl} className={styles.googleBtn}>
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
        width="18"
        height="18"
        alt="Google"
      />
      через Google
    </a>
  );
}
