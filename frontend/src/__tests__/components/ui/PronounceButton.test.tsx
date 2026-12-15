import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import api from "../../../api/client";
import PronounceButton from "../../../components/ui/PronounceButton";

vi.mock("../../../utils/loadVoices", () => ({
  loadVoices: vi.fn().mockResolvedValue([{ lang: "en-US" }]),
}));

const playMock = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);

beforeAll(() => {
  globalThis.SpeechSynthesisUtterance = vi.fn(
    function () {},
  ) as unknown as typeof SpeechSynthesisUtterance;
  Object.defineProperty(window, "speechSynthesis", {
    writable: true,
    configurable: true,
    value: {
      cancel: vi.fn(),
      speak: vi.fn(),
    } as unknown as SpeechSynthesis,
  });
  globalThis.Audio = vi.fn(function () {
    return {
      play: playMock,
    };
  }) as unknown as typeof Audio;
  globalThis.URL.createObjectURL = vi
    .fn()
    .mockReturnValue("blob:test-audio-url");
});

afterEach(() => {
  vi.restoreAllMocks();
  playMock.mockClear();
});

it("should render pronunciation button with accessible name", async () => {
  render(<PronounceButton word="hello" lang="en" />);
  const btn = screen.getByRole("button", { name: "Прослухати вимову" });

  expect(btn).toBeInTheDocument();
  await waitFor(() => {
    expect(btn).not.toHaveAttribute("title");
  });
});

it("should use browser speech synthesis when language is supported", async () => {
  const user = userEvent.setup();
  render(<PronounceButton word="hello" lang="en" />);
  const btn = screen.getByRole("button", { name: "Прослухати вимову" });

  await waitFor(() => {
    expect(btn).not.toHaveAttribute("title");
  });

  await user.click(btn);

  expect(window.speechSynthesis.speak).toHaveBeenCalled();
});

it("should fallback to backend TTS when language is not supported", async () => {
  const user = userEvent.setup();
  const postSpy = vi.spyOn(api, "post").mockResolvedValue({
    data: new Blob(["mock-audio"], { type: "audio/mpeg" }),
  });

  render(<PronounceButton word="привіт" lang="uk" />);
  const btn = screen.getByRole("button", { name: "Прослухати вимову" });

  await waitFor(() => {
    expect(btn).toHaveAttribute("title");
  });

  await user.click(btn);

  await waitFor(() => {
    expect(postSpy).toHaveBeenCalledWith(
      "/tts",
      { text: "привіт", language: "uk" },
      { responseType: "blob" },
    );
    expect(playMock).toHaveBeenCalled();
  });
});
