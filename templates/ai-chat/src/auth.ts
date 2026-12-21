import { createMiddleware } from "@tanstack/react-start";

// AUTH STUB: this lets every request through. Plug your identity provider in here: read the
// session or token from request.headers, return a 401 Response when it is missing or invalid,
// and hand the user to handlers with next({ context: { user } }).
export const auth = createMiddleware().server(({ next }) => next());
