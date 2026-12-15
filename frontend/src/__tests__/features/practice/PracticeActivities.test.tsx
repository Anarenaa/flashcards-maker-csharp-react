import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Flashcard } from "../../../types/models";
import PracticeTask from "../../../features/practice/PracticeTask";
import PracticeQuiz, {
  type QuizFlashcard,
} from "../../../features/practice/activities/PracticeQuiz";
import PracticeMatching from "../../../features/practice/activities/PracticeMatching";
import PracticeWriting from "../../../features/practice/activities/PracticeWriting";
import PracticeSummary from "../../../features/practice/PracticeSummary";

vi.mock("../../../components/ui/PronounceButton", () => ({
  default: ({ word }: { word: string }) => (
    <button type="button" aria-label="Прослухати вимову">
      {word}
    </button>
  ),
}));

vi.mock("react-simple-keyboard", () => ({
  default: () => <div role="group" aria-label="Віртуальна клавіатура" />,
}));

describe("PracticeTask - Review Mode (mode 1)", () => {
  const card: Flashcard = {
    id: 10,
    term: "epiphany",
    definition: "прозріння",
    fromLang: "en",
    toLang: "uk",
  };

  it("flips card on click and Space, navigates with arrows and buttons", async () => {
    const user = userEvent.setup();
    const saveStep = vi.fn();
    const nextTask = vi.fn();
    const goToPrev = vi.fn();

    render(
      <PracticeTask
        task={{ assignedMode: 1, card }}
        currentIndex={0}
        shuffle={(a) => a}
        saveStep={saveStep}
        markWrong={vi.fn()}
        nextTask={nextTask}
        goToPrev={goToPrev}
        isReversed={false}
      />,
    );

    expect(screen.getByText("Переверніть картку")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Попередня картка" }),
    ).toBeDisabled();

    const flipBtn = screen.getByRole("button", {
      name: "Перевернути картку",
      pressed: false,
    });
    await user.click(flipBtn);
    expect(
      screen.getByRole("button", { name: "Показати термін", pressed: true }),
    ).toBeInTheDocument();

    await user.keyboard(" ");
    expect(
      screen.getByRole("button", {
        name: "Перевернути картку",
        pressed: false,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Наступна картка" }));
    expect(saveStep).toHaveBeenCalledWith(10, true, 1);
    expect(nextTask).toHaveBeenCalledTimes(1);
  });

  it("enables previous button and calls goToPrev when currentIndex > 0", async () => {
    const user = userEvent.setup();
    const goToPrev = vi.fn();

    render(
      <PracticeTask
        task={{ assignedMode: 1, card }}
        currentIndex={2}
        shuffle={(a) => a}
        saveStep={vi.fn()}
        markWrong={vi.fn()}
        nextTask={vi.fn()}
        goToPrev={goToPrev}
        isReversed={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Попередня картка" }));
    expect(goToPrev).toHaveBeenCalledTimes(1);
  });
});

describe("PracticeQuiz", () => {
  const card: QuizFlashcard = {
    id: 1,
    term: "Apple",
    definition: "Яблуко",
    fromLang: "en",
    toLang: "uk",
    options: ["Груша", "Яблуко", "Слива"],
  };

  it("calls onAnswer(true) for correct option and disables all option buttons", async () => {
    const user = userEvent.setup();
    const onAnswer = vi.fn();
    render(<PracticeQuiz card={card} onAnswer={onAnswer} isReversed={false} />);

    await user.click(screen.getByRole("button", { name: "Яблуко" }));

    expect(onAnswer).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Груша" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Яблуко" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Слива" })).toBeDisabled();
  });

  it("calls onAnswer(false) for wrong option", async () => {
    const user = userEvent.setup();
    const onAnswer = vi.fn();
    render(<PracticeQuiz card={card} onAnswer={onAnswer} isReversed={false} />);

    await user.click(screen.getByRole("button", { name: "Груша" }));

    expect(onAnswer).toHaveBeenCalledWith(false);
  });
});

describe("PracticeMatching", () => {
  const batch: Flashcard[] = [
    { id: 1, term: "Dog", definition: "Собака" },
    { id: 2, term: "Cat", definition: "Кіт" },
  ];

  it("matches valid pairs, saves steps, and calls onComplete when all matched", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const onSaveStep = vi.fn();

    render(
      <PracticeMatching
        batch={batch}
        shuffle={(arr) => arr}
        onComplete={onComplete}
        onSaveStep={onSaveStep}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Dog" }));
    await user.click(screen.getByRole("button", { name: "Собака" }));
    expect(onSaveStep).toHaveBeenCalledWith(1, true, 3);

    await user.click(screen.getByRole("button", { name: "Cat" }));
    await user.click(screen.getByRole("button", { name: "Кіт" }));
    expect(onSaveStep).toHaveBeenCalledWith(2, true, 3);

    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));
  });

  it("does not save step when selecting mismatched pair", async () => {
    const user = userEvent.setup();
    const onSaveStep = vi.fn();

    render(
      <PracticeMatching
        batch={batch}
        shuffle={(arr) => arr}
        onComplete={vi.fn()}
        onSaveStep={onSaveStep}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Dog" }));
    await user.click(screen.getByRole("button", { name: "Кіт" }));

    expect(onSaveStep).not.toHaveBeenCalled();
  });
});

describe("PracticeWriting", () => {
  const card: Flashcard = {
    id: 5,
    term: "Apple",
    definition: "Яблуко",
    fromLang: "en",
    toLang: "uk",
  };

  it("accepts case-insensitive trimmed answer and disables input after check", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(
      <PracticeWriting
        card={card}
        onComplete={onComplete}
        isReversed={false}
      />,
    );

    const input = screen.getByLabelText("Введіть відповідь");
    await user.type(input, "  apple  ");
    await user.click(screen.getByRole("button", { name: "Перевірити" }));

    expect(onComplete).toHaveBeenCalledWith(true);
    expect(input).toBeDisabled();
    expect(screen.getByRole("button", { name: "Перевірити" })).toBeDisabled();
  });

  it("shows correct answer feedback on wrong submission via Enter key", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(
      <PracticeWriting
        card={card}
        onComplete={onComplete}
        isReversed={false}
      />,
    );

    await user.type(
      screen.getByLabelText("Введіть відповідь"),
      "orange{Enter}",
    );

    expect(onComplete).toHaveBeenCalledWith(false);
    expect(screen.getByRole("status")).toHaveTextContent("Правильно: Apple");
  });

  it("toggles virtual keyboard visibility", async () => {
    const user = userEvent.setup();

    render(
      <PracticeWriting card={card} onComplete={vi.fn()} isReversed={false} />,
    );

    const toggleBtn = screen.getByRole("button", {
      name: "Показати віртуальну клавіатуру",
      pressed: false,
    });
    await user.click(toggleBtn);

    expect(
      screen.getByRole("button", {
        name: "Сховати віртуальну клавіатуру",
        pressed: true,
      }),
    ).toBeInTheDocument();
  });
});

describe("PracticeSummary", () => {
  it("shows retry button and error count only when canRetry is true", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onRestart = vi.fn();
    const onNextSession = vi.fn();

    const { rerender } = render(
      <PracticeSummary
        wrongCount={2}
        canRetry={true}
        onRetry={onRetry}
        onRestart={onRestart}
        onNextSession={onNextSession}
        isLastMode={false}
        isLastPage={false}
        isFinalMixedRound={false}
      />,
    );

    expect(screen.getByText("Помилок: 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Виправити помилки" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Пройти спочатку" }));
    expect(onRestart).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Далі" }));
    expect(onNextSession).toHaveBeenCalledTimes(1);

    rerender(
      <PracticeSummary
        wrongCount={0}
        canRetry={false}
        onRetry={onRetry}
        onRestart={onRestart}
        onNextSession={onNextSession}
        isLastMode={true}
        isLastPage={true}
        isFinalMixedRound={true}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Виправити помилки" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Повернутись до сету" }),
    ).toBeInTheDocument();
  });
});
