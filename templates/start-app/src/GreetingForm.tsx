import { Button, Group, Text, TextInput } from "@mantine/core";
import { useState, type FormEvent } from "react";
import classes from "./GreetingForm.module.css";

interface GreetingFormProps {
  greet: (name: string) => Promise<string>;
}

export function GreetingForm({ greet }: GreetingFormProps) {
  const [name, setName] = useState("");
  const [greeting, setGreeting] = useState<string>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGreeting(await greet(name));
  }

  return (
    <form onSubmit={handleSubmit}>
      <Group align="end">
        <TextInput
          label="Name"
          required
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          className={classes.nameInput}
        />
        <Button type="submit">Greet</Button>
      </Group>
      {greeting && (
        <Text mt="md" className={classes.greeting}>
          {greeting}
        </Text>
      )}
    </form>
  );
}
