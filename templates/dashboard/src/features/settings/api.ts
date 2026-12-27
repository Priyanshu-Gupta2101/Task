import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: string;
  bio: string;
}

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  bio: z.string().trim().max(160, "Keep it under 160 characters."),
});
export type ProfileValues = z.infer<typeof profileSchema>;

const profileKey = ["me"] as const;

export function useProfile() {
  return useQuery({
    queryKey: profileKey,
    queryFn: ({ signal }) => api.get<Profile>("/me", { signal }),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: ProfileValues) => api.patch<Profile>("/me", values),
    onSuccess: (profile) => qc.setQueryData(profileKey, profile),
  });
}
