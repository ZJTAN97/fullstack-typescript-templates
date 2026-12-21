import { describe, expect, it } from "vitest";
import { convertTemperatureTool } from "./temperature.ts";
import { convertTemperature } from "./temperature.server.ts";

describe("convert_temperature tool", () => {
  it("converts Celsius to Fahrenheit", async () => {
    expect(await convertTemperature.execute?.({ value: 100, unit: "celsius" })).toEqual({
      celsius: 100,
      fahrenheit: 212,
    });
  });

  it("converts Fahrenheit to Celsius", async () => {
    expect(await convertTemperature.execute?.({ value: 50, unit: "fahrenheit" })).toEqual({
      celsius: 10,
      fahrenheit: 50,
    });
  });

  it("rounds to one decimal place", async () => {
    expect(await convertTemperature.execute?.({ value: 70, unit: "fahrenheit" })).toEqual({
      celsius: 21.1,
      fahrenheit: 70,
    });
  });

  it("rejects input that is not a number with a known unit", () => {
    const { inputSchema } = convertTemperatureTool;

    expect(inputSchema.safeParse({ value: "hot", unit: "celsius" }).success).toBe(false);
    expect(inputSchema.safeParse({ value: 20, unit: "kelvin" }).success).toBe(false);
    expect(inputSchema.safeParse({ value: 20 }).success).toBe(false);
  });
});
