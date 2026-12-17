import { useEffect, useRef } from "react";
import { Link } from "react-router";
import PageTitle from "../components/ui/PageTitle";
import styles from "./HomePage.module.scss";

const DECORATIVE_SQUARES = Array.from(
  { length: 15 },
  (_, n) => `square-${n + 1}`,
);

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
          }
        });
      },
      { threshold: 0.15 },
    );

    if (containerRef.current) {
      const cards = containerRef.current.querySelectorAll(
        `.${styles.featureCard}`,
      );
      cards.forEach((card) => observer.observe(card));
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={styles.homepageWrapper}>
      <PageTitle />
      <div className={styles.squaresWrapper} aria-hidden="true">
        {DECORATIVE_SQUARES.map((squareId) => (
          <div key={squareId} className={styles.square}></div>
        ))}
      </div>

      <main>
        <section className={styles.heroViewport}>
          <nav className={styles.topRightNav} aria-label="Авторизація">
            <Link to="/register" className={styles.btn}>
              Реєстрація
            </Link>
            <Link to="/login" className={styles.btn}>
              Увійти
            </Link>
          </nav>

          <div className={styles.heroContent}>
            <h1>Flashcards Maker</h1>
            <p>Твій ідеальний простір для навчання</p>
            <div className={styles.scrollDown}>
              <a href="#features">Погортати вниз ↓</a>
            </div>
          </div>
        </section>

        <section id="features" className={styles.featuresContainer}>
          <div className={styles.featureCard}>
            <div className={styles.featureInfo}>
              <h2>Глибоке занурення</h2>
              <p>
                Опановуй нові знання без обмежень. Створюй унікальні тематичні
                сети карток вручну або генеруй їх за лічені секунди за допомогою
                ШІ — просто за описом теми чи завантаженим фото. Досліджуй чужі
                сети, додавай найкращі з них у власні колекції та закріплюй
                матеріал у зручному тренажері практики. Фокусуйся на головному —
                твоєму результаті навчання.
              </p>
            </div>
            <div className={styles.featureImgWrapper}>
              <img src="/images/HomePage/girl-tablet.png" alt="Навчання" />
            </div>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureInfo}>
              <h2>Завжди під рукою</h2>
              <p>
                Твої знання завжди у твоїй кишені. Вчися в метро, у черзі чи на
                прогулянці — додаток ідеально працює на смартфонах, планшетах та
                на інших пристроях за допомогою нашої адаптації.
              </p>
            </div>
            <div className={styles.featureImgWrapper}>
              <img src="/images/HomePage/girl-phone.png" alt="Мобільність" />
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>&copy; 2026 Flashcards Maker. Створено для твого успіху.</p>
      </footer>
    </div>
  );
}
