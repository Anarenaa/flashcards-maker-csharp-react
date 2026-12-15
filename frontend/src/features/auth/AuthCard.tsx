import type { ReactNode } from "react";
import authStyles from "../../pages/auth/AuthShared.module.scss";

export interface AuthCardProps {
  title?: string;
  cardClassName?: string;
  children: ReactNode;
}

export default function AuthCard({
  title,
  cardClassName = "",
  children,
}: AuthCardProps) {
  return (
    <div className={authStyles.authBody}>
      <div className={`${authStyles.authCard} ${cardClassName}`.trim()}>
        {title && <h2 className={authStyles.title}>{title}</h2>}
        {children}
      </div>
    </div>
  );
}
