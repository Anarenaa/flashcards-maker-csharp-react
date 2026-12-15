import { FunnelX } from "lucide-react";
import { LANGUAGES } from "../../../constants/languages";
import Select from "../../../components/ui/Select";
import Button from "../../../components/ui/Button";
import type {
  Category,
  SetsFiltersState,
  SetTypeOption,
} from "../../../types/models";
import styles from "../SetsFilterPanel.module.scss";

export interface SetsFiltersProps {
  categoryId: string;
  setType: string;
  fromLangCode: string;
  categories: Category[];
  types: SetTypeOption[];
  onChange: (patch: Partial<SetsFiltersState>) => void;
  hasResettableFilters?: boolean;
  onResetFilters: () => void;
}

export default function SetsFilters({
  categoryId,
  setType,
  fromLangCode,
  categories,
  types,
  onChange,
  hasResettableFilters = false,
  onResetFilters,
}: SetsFiltersProps) {
  return (
    <div className={styles.searchRowBottom}>
      <Select
        aria-label="Категорія"
        value={categoryId}
        onChange={(e) => onChange({ categoryId: e.target.value })}
      >
        <option value="">Усі категорії</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </Select>

      <Select
        aria-label="Тип сету"
        value={setType}
        onChange={(e) => onChange({ setType: e.target.value })}
      >
        <option value="">Усі типи</option>
        {types.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </Select>

      <Select
        aria-label="Мова"
        value={fromLangCode}
        onChange={(e) => onChange({ fromLangCode: e.target.value })}
      >
        <option value="">Усі мови</option>
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </Select>

      <Button
        variant="secondary"
        className={styles.btnResetFilters}
        onClick={onResetFilters}
        disabled={!hasResettableFilters}
        title="Скинути фільтри"
        aria-label="Скинути фільтри"
      >
        <FunnelX size={18} aria-hidden="true" />
      </Button>
    </div>
  );
}
