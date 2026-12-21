import { MantineProvider } from "@mantine/core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { GreetingForm } from "./GreetingForm.tsx";
import { theme } from "./theme.ts";

describe("greeting form", () => {
  it("shows the greeting returned for the entered name", async () => {
    const screen = await render(
      <MantineProvider theme={theme}>
        <GreetingForm greet={async (name) => `Hi, ${name}!`} />
      </MantineProvider>,
    );

    await screen.getByRole("textbox", { name: "Name" }).fill("Ada");
    await screen.getByRole("button", { name: "Greet" }).click();

    await expect.element(screen.getByText("Hi, Ada!")).toBeVisible();
  });
});
