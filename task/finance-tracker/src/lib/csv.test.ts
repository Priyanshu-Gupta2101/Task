import { describe, expect, it } from "vitest";
import { importCSV, parseCSV, toCSV } from "./csv";
import type { Transaction } from "./types";

const sample: Transaction[] = [
  {
    id: "a",
    type: "expense",
    amount: 123_450,
    currency: "INR",
    category: "dining",
    date: "2026-12-01",
    note: 'Dinner, "the good place"\nwith friends',
    createdAt: 1,
  },
  {
    id: "b",
    type: "income",
    amount: 5_000,
    currency: "USD",
    category: "freelance",
    date: "2026-12-02",
    note: "=HYPERLINK(evil)",
    createdAt: 2,
  },
];

describe("CSV", () => {
  it("round-trips transactions, quoting and formula-guarding cells", () => {
    const csv = toCSV(sample);
    expect(csv).toContain("'=HYPERLINK(evil)");
    const { transactions, errors } = importCSV(csv, "INR");
    expect(errors).toEqual([]);
    expect(transactions).toEqual(
      sample.map((t) => ({ type: t.type, amount: t.amount, currency: t.currency, category: t.category, date: t.date, note: t.note })),
    );
  });

  it("parses quoted fields and CRLF", () => {
    expect(parseCSV('a,"b,c"\r\n"d""e",f\r\n')).toEqual([
      ["a", "b,c"],
      ['d"e', "f"],
    ]);
  });

  it("reports bad rows without failing the whole import", () => {
    const result = importCSV(
      "date,type,category,amount\n2026-13-01,expense,Dining,10\n2026-12-01,expense,Groceries,12.5\n",
      "INR",
    );
    expect(result.transactions).toHaveLength(1);
    expect(result.transactions[0]).toMatchObject({ amount: 1_250, category: "groceries", currency: "INR" });
    expect(result.errors[0]).toMatch(/Row 2/);
  });
});
