import { z } from "zod";

// Define the data models parsed from the CSV files

export const postSchema = z.object({
  key: z.string(),
  country: z.string(),
  post: z.string(),
  hardship: z.number(),
  cola: z.number(),
});

export type Post = z.infer<typeof postSchema>;

export const fsPaySchema = z.object({
  grade: z.number(),
  step: z.number(),
  base_salary: z.number(),
  overseas_salary: z.number(),
});

export type FSPay = z.infer<typeof fsPaySchema>;

export const spendableIncomeSchema = z.object({
  salary_floor: z.number(),
  fs1: z.number(),
  fs2: z.number(),
  fs3: z.number(),
  fs4: z.number(),
  fs5: z.number(),
  fs6: z.number(),
});

export type SpendableIncome = z.infer<typeof spendableIncomeSchema>;
