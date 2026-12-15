import { getCardsCountLabel } from "../../utils/getCardsCountLabel";
import { formatLocalDate } from "../../utils/formatLocalDate";
import {
  userNameRule,
  emailRule,
  passwordRule,
} from "../../utils/validationRules";

describe("getCardsCountLabel", () => {
  it("returns singular form for 1, 21, 101", () => {
    expect(getCardsCountLabel(1)).toBe("картка");
    expect(getCardsCountLabel(21)).toBe("картка");
    expect(getCardsCountLabel(101)).toBe("картка");
  });

  it("returns paucal form for 2-4, 22-24", () => {
    expect(getCardsCountLabel(2)).toBe("картки");
    expect(getCardsCountLabel(3)).toBe("картки");
    expect(getCardsCountLabel(4)).toBe("картки");
    expect(getCardsCountLabel(22)).toBe("картки");
  });

  it("returns plural form for 0, 5-20, 25, 111-114", () => {
    expect(getCardsCountLabel(0)).toBe("карток");
    expect(getCardsCountLabel(5)).toBe("карток");
    expect(getCardsCountLabel(11)).toBe("карток");
    expect(getCardsCountLabel(12)).toBe("карток");
    expect(getCardsCountLabel(14)).toBe("карток");
    expect(getCardsCountLabel(111)).toBe("карток");
  });
});

describe("formatLocalDate", () => {
  it("returns empty string for empty input", () => {
    expect(formatLocalDate("")).toBe("");
    expect(formatLocalDate(null)).toBe("");
    expect(formatLocalDate(undefined)).toBe("");
  });

  it("formats ISO dates with and without time consistently", () => {
    const withTime = formatLocalDate("2026-08-01T10:30:00Z");
    const dateOnly = formatLocalDate("2026-08-01T10:30:00", {
      withTime: false,
    });

    expect(withTime).toContain("2026");
    expect(dateOnly).toContain("2026");
    expect(withTime.length).toBeGreaterThan(dateOnly.length);
  });
});

describe("validationRules", () => {
  it("validates username rules", () => {
    expect(userNameRule.safeParse("valid_user.1").success).toBe(true);
    expect(userNameRule.safeParse("").success).toBe(false);
    expect(userNameRule.safeParse("ананас").success).toBe(false);
    expect(userNameRule.safeParse("invalid name!").success).toBe(false);
  });

  it("validates email rules", () => {
    expect(emailRule.safeParse("user@example.com").success).toBe(true);
    expect(emailRule.safeParse("").success).toBe(false);
    expect(emailRule.safeParse("not-an-email").success).toBe(false);
  });

  it("validates password rules", () => {
    expect(passwordRule.safeParse("Secret123").success).toBe(true);
    expect(passwordRule.safeParse("").success).toBe(false);
    expect(passwordRule.safeParse("      ").success).toBe(false);
  });
});
