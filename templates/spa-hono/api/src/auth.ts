import { createMiddleware } from "hono/factory";

// AUTH STUB: this lets every request through. Plug your identity provider in here:
// verify the session or token, reject with 401 when it is missing or invalid, and expose the
// user to handlers with c.set(...) (declare its type via createMiddleware's generic).
export const auth = createMiddleware((_c, next) => next());
