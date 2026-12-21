import { Alert, Typography } from "@mantine/core";
import { MDXContent } from "@content-collections/mdx/react";
import type { ReactNode } from "react";

function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Alert title={title} my="md">
      {children}
    </Alert>
  );
}

export function DocContent({ mdx }: { mdx: string }) {
  return (
    <Typography>
      <MDXContent code={mdx} components={{ Callout }} />
    </Typography>
  );
}
