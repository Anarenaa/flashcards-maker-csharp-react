import { render, fireEvent, waitFor } from "@testing-library/react";
import api from "../../../api/client";
import PronounceButton from "../../../components/ui/PronounceButton";

vi.mock("../../../utils/loadVoices", () => ({
  loadVoices: vi.fn().mockResolvedValue([{ lang: "en-US" }]),
}));

const playMock = vi.fn().mockResolvedValue();

beforeAll(() => {
  global.SpeechSynthesisUtterance = vi.fn(function () {});
  global.window.speechSynthesis = {
    cancel: vi.fn(),
    speak: vi.fn(),
  };
  global.Audio = vi.fn(function () {
    return {
      play: playMock,
    };
  });
  global.URL.createObjectURL = vi.fn().mockReturnValue("blob:test-audio-url");
});

afterEach(() => {
  vi.restoreAllMocks();
  playMock.mockClear();
});

it("should render pronunciation button with Volume icon", () => {
  const { container } = render(<PronounceButton word="hello" lang="en" />);
  expect(container.querySelector(".speak-btn")).not.toBeNull();
});

it("should use browser speech synthesis when language is supported", async () => {
  const { container } = render(<PronounceButton word="hello" lang="en" />);

  await waitFor(() => {
    expect(container.querySelector(".speak-btn")).not.toHaveAttribute("title");
  });

  fireEvent.click(container.querySelector(".speak-btn"));

  expect(window.speechSynthesis.speak).toHaveBeenCalled();
});

it("should fallback to backend TTS when language is not supported", async () => {
  const postSpy = vi.spyOn(api, "post").mockResolvedValue({
    data: new Blob(["mock-audio"], { type: "audio/mpeg" }),
  });

  const { container } = render(<PronounceButton word="привіт" lang="uk" />);

  await waitFor(() => {
    expect(container.querySelector(".speak-btn")).toHaveAttribute("title");
  });

  fireEvent.click(container.querySelector(".speak-btn"));

  await waitFor(() => {
    expect(postSpy).toHaveBeenCalledWith(
      "/tts",
      { text: "привіт", language: "uk" },
      { responseType: "blob" },
    );
    expect(playMock).toHaveBeenCalled();
  });
});
