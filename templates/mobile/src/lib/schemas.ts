import { z } from 'zod';

/**
 * Domain schemas. Used for form validation AND to parse API responses,
 * so a backend that drifts from the contract fails loudly in one place.
 */

export const itemStatuses = ['todo', 'in_progress', 'done'] as const;
export const itemStatusLabels: Record<ItemStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

export const itemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.enum(itemStatuses),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Item = z.infer<typeof itemSchema>;
export type ItemStatus = Item['status'];

export const itemInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(80, 'Title must be 80 characters or fewer'),
  description: z.string().trim().max(500, 'Description must be 500 characters or fewer'),
  status: z.enum(itemStatuses),
});
export type ItemInput = z.infer<typeof itemInputSchema>;

export const pageSchema = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    /** Pass back as `cursor` to fetch the next page; null when there are no more. */
    nextCursor: z.string().nullable(),
    total: z.number(),
  });
export type Page<T> = { items: T[]; nextCursor: string | null; total: number };

export const statsSchema = z.object({
  total: z.number(),
  todo: z.number(),
  inProgress: z.number(),
  done: z.number(),
});
export type Stats = z.infer<typeof statsSchema>;

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
});
export type User = z.infer<typeof userSchema>;

export const sessionSchema = z.object({
  token: z.string(),
  user: userSchema,
});
export type Session = z.infer<typeof sessionSchema>;

export const signInSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type SignInInput = z.infer<typeof signInSchema>;
