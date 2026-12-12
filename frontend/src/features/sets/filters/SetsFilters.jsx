import { LANGUAGES } from "../../../constants/languages";
import Select from "../../../components/ui/Select";
import styles from "../SetsFilterPanel.module.scss";

export default function SetsFilters({
  categoryId,
  setType,
  fromLangCode,
  categories,
  types,
  onChange,
}) {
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
    </div>
  );
}
