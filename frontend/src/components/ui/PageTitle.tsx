const APP_TITLE = "Flashcards Maker";

export interface PageTitleProps {
  title?: string;
}

export default function PageTitle({ title }: PageTitleProps) {
  return <title>{title ? `${title} — ${APP_TITLE}` : APP_TITLE}</title>;
}
