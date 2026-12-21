import { z } from "zod";

const text = z.string().trim().min(1);

export const frontmatterSchema = z.strictObject({
  title: text,
  description: text,
  section: text,
  order: z.int(),
});
