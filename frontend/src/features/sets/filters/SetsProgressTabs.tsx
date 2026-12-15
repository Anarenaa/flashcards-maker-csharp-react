import styles from "../SetsFilterPanel.module.scss";

interface ProgressTab {
  value: string;
  label: string;
}

const TABS: ProgressTab[] = [
  { value: "", label: "Усі сети" },
  { value: "notstarted", label: "Не початі" },
  { value: "inprogress", label: "В процесі" },
  { value: "completed", label: "Вивчені" },
];

export interface SetsProgressTabsProps {
  activeProgress: string;
  onChange: (progress: string) => void;
}

export default function SetsProgressTabs({
  activeProgress,
  onChange,
}: SetsProgressTabsProps) {
  return (
    <div
      className={styles.tabs}
      role="tablist"
      aria-label="Фільтр за прогресом"
    >
      {TABS.map(({ value, label }) => {
        const isActive = activeProgress === value;
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`${styles.tabItem} ${isActive ? styles.active : ""}`}
            onClick={() => {
              if (!isActive) onChange(value);
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
