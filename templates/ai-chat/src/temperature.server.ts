import { convertTemperatureTool } from "./temperature.ts";

const toOneDecimal = (value: number) => Math.round(value * 10) / 10;

export const convertTemperature = convertTemperatureTool.server(({ value, unit }) =>
  unit === "celsius"
    ? { celsius: value, fahrenheit: toOneDecimal((value * 9) / 5 + 32) }
    : { celsius: toOneDecimal(((value - 32) * 5) / 9), fahrenheit: value },
);
