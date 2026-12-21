import { Link } from "@tanstack/react-router";
import type { ComponentProps } from "react";

export function renderDocLink(slug: string) {
  return (props: ComponentProps<"a">) => <Link {...props} to="/docs/$slug" params={{ slug }} />;
}
