import { Combobox, Text, TextInput, useCombobox } from "@mantine/core";
import { useEffect, useState } from "react";
import type { SearchResult } from "./search.ts";
import classes from "./DocSearch.module.css";

export function DocSearch({
  search,
  onOpen,
}: {
  search: (query: string) => SearchResult[];
  onOpen: (slug: string) => void;
}) {
  const combobox = useCombobox();
  const { selectFirstOption } = combobox;
  const [query, setQuery] = useState("");
  const results = search(query);

  useEffect(() => {
    selectFirstOption();
  }, [selectFirstOption, query]);

  function open(slug: string) {
    onOpen(slug);
    setQuery("");
    combobox.closeDropdown();
  }

  return (
    <Combobox store={combobox} onOptionSubmit={open} width={360} position="bottom-end">
      <Combobox.Target>
        <TextInput
          aria-label="Search docs"
          placeholder="Search docs"
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            combobox.openDropdown();
          }}
          onFocus={() => combobox.openDropdown()}
          onBlur={() => combobox.closeDropdown()}
          className={classes.input}
        />
      </Combobox.Target>
      <Combobox.Dropdown hidden={!query.trim()}>
        <Combobox.Options>
          {results.length === 0 && <Combobox.Empty>No pages match.</Combobox.Empty>}
          {results.map((result) => (
            <Combobox.Option key={result.slug} value={result.slug}>
              <Text size="sm" fw={500}>
                {result.title}
              </Text>
              <Text size="xs" className={classes.excerpt}>
                {result.excerpt}
              </Text>
            </Combobox.Option>
          ))}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
