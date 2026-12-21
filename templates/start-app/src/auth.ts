import { createMiddleware } from "@tanstack/react-start";

// AUTH STUB: this lets every call through. Plug your identity provider in here: read the
// session or token with getRequestHeaders() from "@tanstack/react-start/server", throw when it
// is missing or invalid, and hand the user to handlers with next({ context: { user } }).
export const auth = createMiddleware({ type: "function" }).server(({ next }) => next());
