import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { LandingPage } from "./LandingPage";

describe("LandingPage", () => {
  it("menampilkan judul dan tautan masuk", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Tagihan terbit sendiri. Penghuni tercatat rapi. Kost tenang tiap bulan.",
      }),
    ).toBeInTheDocument();
    const masuk = screen.getAllByRole("link", { name: /Masuk/ });
    expect(masuk.length).toBeGreaterThan(0);
    masuk.forEach((a) => expect(a).toHaveAttribute("href", "/login"));
  });
});
