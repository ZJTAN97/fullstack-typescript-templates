# AGENTS.md

Conventions for this project. Follow them in generated code as well as hand-written code.

## Layout

One package:

- `content/docs/*.mdx`: the pages, one flat folder. The file name is the slug and the URL
  (`/docs/<slug>`).
- `content-collections.ts`: validates frontmatter with `src/frontmatter.ts`, compiles MDX
  (`remark-gfm`, Shiki) and adds `slug` and `searchText` to each page. The generated
  `.content-collections/` folder is imported as `"content-collections"` (tsconfig `paths`); never
  edit or commit it.
- `src/routes/`: file-based routes (`routeTree.gen.ts` is generated; never edit it).
  `__root.tsx` renders the HTML shell, `MantineProvider` and the layout (header with search,
  sidebar); `docs.$slug.tsx` renders a page; `index.tsx` lists every page.
- `src/docs.ts`: the only module that reads `allDocs`. Exports `sidebar`, `findDoc(slug)` and
  `search(query)`.
- Pure logic, tested in node: `frontmatter.ts` (schema), `navigation.ts` (`buildSidebar`,
  `pageNeighbours`), `search.ts` (`toSearchText`, `searchDocs`).
- Components: `Sidebar.tsx`, `DocContent.tsx` (MDX components such as `Callout`),
  `DocSearch.tsx` (+ `DocSearch.module.css`, `DocSearch.test.tsx`), `docLink.tsx`
  (`renderDocLink(slug)` for Mantine `renderRoot`).

## Commands

Run `pnpm` from this folder: `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm format`,
`pnpm typecheck`, `pnpm build`. Before finishing a change, `pnpm lint`, `pnpm format:check`,
`pnpm typecheck` and `pnpm test` must pass. Lint warnings count as failures.

Dependency versions live in the `catalog:` of `pnpm-workspace.yaml`; reference them as
`"catalog:"` in `package.json`.

## TypeScript

- Strict mode with `noUncheckedIndexedAccess`. No `any`, no non-null assertions to silence errors.
- Relative imports keep their `.ts`/`.tsx` extension. Use `import type` for type-only imports
  (enforced by lint).
- Only erasable syntax (no `enum`, `namespace` or constructor parameter properties).

## Content

- Every page needs `title`, `description`, `section` and `order` (an integer). The schema is
  strict, so unknown fields fail the build. To add a field, change `src/frontmatter.ts` and
  `src/frontmatter.test.ts` together.
- A page is only prerendered if a link reaches it from `/`. The sidebar links every page, so
  don't add pages that are hidden from it without also linking them somewhere.
- Link between pages with Markdown links to `/docs/<slug>`.
- New MDX components go in the `components` map in `src/DocContent.tsx` and must be built from
  Mantine components.

## Zod at every boundary

Frontmatter is the only external input. It is parsed by the schema in `src/frontmatter.ts`
during the content-collections build. If you add another input (for example, environment
variables read at build time), parse it with a Zod schema too.

## Search

Search is client-side. `toSearchText` runs at build time; `searchDocs` runs in the browser over
`allDocs`. Keep both pure and covered by `src/search.test.ts`. `DocSearch` takes `search` and
`onOpen` as props; don't import `docs.ts` into it.

## UI and styling

- Mantine components only; the theme is `src/theme.ts`.
- Custom styles go in CSS Modules next to the component, using Mantine's PostCSS preset (`rem()`,
  `light-dark()`, breakpoint mixins). No inline `style`, no global CSS besides Mantine's own
  stylesheet, no other styling library.
- Render router links through Mantine with `renderRoot` (`renderDocLink(slug)` for doc pages) so
  route params stay typed.

## Production

`pnpm build` prerenders every page to `dist/client`. There is no server: the Docker image serves
that folder with nginx (`nginx.conf`, port 3000). Don't add server functions or server routes;
they would not exist in the static output.

## Tests

Test behaviour through these seams only, never internals:

- **Pure logic**: call `frontmatterSchema`, `buildSidebar`/`pageNeighbours`, `toSearchText` and
  `searchDocs` directly with literal inputs and expected outputs.
- **Components**: render them in browser mode inside `MantineProvider`, pass collaborators as
  props (see `renderSearch` in `DocSearch.test.tsx`), and interact through accessible roles and
  labels.
- No network access in tests. Don't mock modules; inject collaborators instead.
