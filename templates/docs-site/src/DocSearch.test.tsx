import { MantineProvider } from "@mantine/core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { DocSearch } from "./DocSearch.tsx";
import { searchDocs } from "./search.ts";
import { theme } from "./theme.ts";

const pages = [
  {
    slug: "docker",
    title: "Docker",
    section: "Operations",
    description: "Build and run the image.",
    searchText: "Every template has a Dockerfile.",
  },
  {
    slug: "styling",
    title: "Styling",
    section: "Conventions",
    description: "CSS Modules only.",
    searchText: "Custom styles go in CSS Modules next to the component.",
  },
];

async function renderSearch() {
  const onOpen = vi.fn<(slug: string) => void>();
  const screen = await render(
    <MantineProvider theme={theme}>
      <DocSearch search={(query) => searchDocs(pages, query)} onOpen={onOpen} />
    </MantineProvider>,
  );
  return { screen, onOpen, input: screen.getByRole("textbox", { name: "Search docs" }) };
}

describe("doc search", () => {
  it("lists matching pages with an excerpt and opens the one you click", async () => {
    const { screen, onOpen, input } = await renderSearch();

    await input.fill("css modules");

    const option = screen.getByRole("option", { name: /Styling/ });
    await expect
      .element(option.getByText("Custom styles go in CSS Modules next to the component."))
      .toBeVisible();
    await expect.element(screen.getByRole("option", { name: /Docker/ })).not.toBeInTheDocument();

    await option.click();

    expect(onOpen).toHaveBeenCalledWith("styling");
    await expect.element(input).toHaveValue("");
  });

  it("opens the top result with Enter", async () => {
    const { onOpen, input } = await renderSearch();

    await input.fill("dockerfile");
    await userEvent.keyboard("{Enter}");

    expect(onOpen).toHaveBeenCalledWith("docker");
  });

  it("moves through results with the arrow keys", async () => {
    const { onOpen, input } = await renderSearch();

    await input.fill("the");
    await userEvent.keyboard("{ArrowDown}{Enter}");

    expect(onOpen).toHaveBeenCalledWith("styling");
  });

  it("says so when nothing matches", async () => {
    const { screen, input } = await renderSearch();

    await input.fill("kubernetes");

    await expect.element(screen.getByText("No pages match.")).toBeVisible();
  });
});
