import { describe, expect, it } from "vitest";
import { userSchema } from "./schema";

const valid = {
  name: "Ada Lovelace",
  email: "Ada@Example.com ",
  role: "editor",
  status: "active",
  team: "Design",
};

describe("userSchema", () => {
  it("accepts valid input and normalises email", () => {
    const parsed = userSchema.parse(valid);
    expect(parsed.email).toBe("ada@example.com");
  });

  it("returns field-level messages", () => {
    const result = userSchema.safeParse({
      ...valid,
      name: "A",
      email: "nope",
      role: "owner",
      team: "",
    });
    expect(result.success).toBe(false);
    const fields = result.error?.flatten().fieldErrors;
    expect(fields?.name?.[0]).toMatch(/at least 2/);
    expect(fields?.email?.[0]).toMatch(/valid email/);
    expect(fields?.role?.[0]).toBe("Choose a role.");
    expect(fields?.team?.[0]).toBe("Choose a team.");
  });
});
