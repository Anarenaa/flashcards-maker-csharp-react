import authStyles from "../../pages/auth/AuthShared.module.scss";

export default function AuthCard({ title, cardClassName = "", children }) {
  return (
    <div className={authStyles.authBody}>
      <div className={`${authStyles.authCard} ${cardClassName}`.trim()}>
        {title && <h2 className={authStyles.title}>{title}</h2>}
        {children}
      </div>
    </div>
  );
}
