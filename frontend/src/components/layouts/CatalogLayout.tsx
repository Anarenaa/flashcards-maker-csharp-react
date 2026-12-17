import type { ReactNode } from "react";
import styles from "./CatalogLayout.module.scss";

export type CatalogLayoutVariant = "default" | "details" | "narrow";

export interface CatalogLayoutProps {
  children: ReactNode;
  variant?: CatalogLayoutVariant;
  className?: string;
}

export interface CatalogSectionProps {
  children: ReactNode;
  className?: string;
  hidden?: boolean;
}

export interface CatalogContentProps extends CatalogSectionProps {
  as?: "div" | "main";
}

const VARIANT_CLASSES: Record<CatalogLayoutVariant, string> = {
  default: "main-page-container",
  details: styles.details,
  narrow: styles.narrow,
};

export function CatalogLayout({
  children,
  variant = "default",
  className = "",
}: CatalogLayoutProps) {
  return (
    <div className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}>
      {children}
    </div>
  );
}

function CatalogHeader({ children, className }: CatalogSectionProps) {
  return <div className={className}>{children}</div>;
}

function CatalogControls({ children, className }: CatalogSectionProps) {
  return <div className={className}>{children}</div>;
}

function CatalogContent({
  children,
  className,
  as: Tag = "div",
}: CatalogContentProps) {
  return <Tag className={className}>{children}</Tag>;
}

function CatalogFooter({ children, className, hidden }: CatalogSectionProps) {
  return (
    <div className={className} hidden={hidden}>
      {children}
    </div>
  );
}

CatalogLayout.Header = CatalogHeader;
CatalogLayout.Controls = CatalogControls;
CatalogLayout.Content = CatalogContent;
CatalogLayout.Footer = CatalogFooter;
