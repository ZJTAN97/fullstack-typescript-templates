import { toolDefinition } from "@tanstack/ai";
import { z } from "zod";

export const convertTemperatureTool = toolDefinition({
  name: "convert_temperature",
  description: "Convert a temperature between Celsius and Fahrenheit.",
  inputSchema: z.object({
    value: z.number().meta({ description: "The temperature to convert" }),
    unit: z.enum(["celsius", "fahrenheit"]).meta({ description: "The unit of value" }),
  }),
  outputSchema: z.object({ celsius: z.number(), fahrenheit: z.number() }),
});
