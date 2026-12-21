import { zValidator } from "@hono/zod-validator";
import { asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import type { Database } from "./db/database.ts";
import { todos } from "./db/schema.ts";

const todoIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const createTodoSchema = z.object({
  title: z.string().trim().min(1).max(200),
});

const updateTodoSchema = createTodoSchema
  .extend({ completed: z.boolean() })
  .partial()
  .refine((input) => Object.keys(input).length > 0, "Provide at least one field to update");

export function createTodoRoutes(db: Database) {
  return new Hono()
    .get("/", async (c) => c.json(await db.select().from(todos).orderBy(asc(todos.id))))
    .post("/", zValidator("json", createTodoSchema), async (c) => {
      const [todo] = await db.insert(todos).values(c.req.valid("json")).returning();
      return c.json(todo, 201);
    })
    .get("/:id", zValidator("param", todoIdSchema), async (c) => {
      const [todo] = await db
        .select()
        .from(todos)
        .where(eq(todos.id, c.req.valid("param").id));
      if (!todo) return c.json({ error: "Todo not found" }, 404);
      return c.json(todo, 200);
    })
    .patch(
      "/:id",
      zValidator("param", todoIdSchema),
      zValidator("json", updateTodoSchema),
      async (c) => {
        const [todo] = await db
          .update(todos)
          .set(c.req.valid("json"))
          .where(eq(todos.id, c.req.valid("param").id))
          .returning();
        if (!todo) return c.json({ error: "Todo not found" }, 404);
        return c.json(todo, 200);
      },
    )
    .delete("/:id", zValidator("param", todoIdSchema), async (c) => {
      const [todo] = await db
        .delete(todos)
        .where(eq(todos.id, c.req.valid("param").id))
        .returning();
      if (!todo) return c.json({ error: "Todo not found" }, 404);
      return c.body(null, 204);
    });
}
