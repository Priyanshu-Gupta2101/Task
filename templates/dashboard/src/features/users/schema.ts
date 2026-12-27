import { z } from "zod";
import { USER_ROLES, USER_STATUSES } from "./types";

/** Single source of truth for user form validation. Mirror it on the backend (e.g. Pydantic). */
export const userSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  role: z.enum(USER_ROLES, { error: "Choose a role." }),
  status: z.enum(USER_STATUSES, { error: "Choose a status." }),
  team: z.string().trim().min(1, "Choose a team."),
});

export type UserFormValues = z.infer<typeof userSchema>;
