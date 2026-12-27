import { daysInMonth, monthKeyOf, monthRange, parseISODate, todayISO } from "./dates";
import type { Budget, CategoryId, LedgerState, Transaction, TxType } from "./types";

/** Small deterministic PRNG so the demo looks the same on every reset. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rupees = (n: number) => Math.round(n) * 100;

export const SEED_BUDGETS: Budget[] = [
  { category: "groceries", amount: rupees(14_000), currency: "INR" },
  { category: "dining", amount: rupees(8_000), currency: "INR" },
  { category: "transport", amount: rupees(6_000), currency: "INR" },
  { category: "shopping", amount: rupees(9_000), currency: "INR" },
  { category: "utilities", amount: rupees(7_000), currency: "INR" },
  { category: "entertainment", amount: rupees(3_500), currency: "INR" },
  { category: "subscriptions", amount: rupees(1_500), currency: "INR" },
  { category: "health", amount: rupees(4_000), currency: "INR" },
];

/** Six months of believable activity for a salaried professional in Bengaluru, ending today. */
export function createSeedState(now: Date = new Date()): LedgerState {
  const rand = mulberry32(20261224);
  const between = (min: number, max: number) => min + rand() * (max - min);
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(rand() * items.length)]!;
  const chance = (p: number) => rand() < p;

  const today = todayISO(now);
  const currentMonth = monthKeyOf(today);
  const months = monthRange(currentMonth, 6);
  const transactions: Transaction[] = [];
  let seq = 0;

  for (const [monthIndex, month] of months.entries()) {
    const lastDay = month === currentMonth ? Number(today.slice(8, 10)) : daysInMonth(month);
    const isDecember = month.endsWith("-12");
    const add = (
      type: TxType,
      category: CategoryId,
      amount: number,
      note: string,
      day = Math.ceil(between(0, lastDay)) || 1,
    ) => {
      if (day > lastDay) return;
      const date = `${month}-${String(day).padStart(2, "0")}`;
      seq += 1;
      transactions.push({
        id: `seed-${String(seq).padStart(4, "0")}`,
        type,
        amount,
        currency: "INR",
        category,
        date,
        note,
        createdAt: parseISODate(date).getTime() + seq,
      });
    };
    const randomDay = () => Math.ceil(between(0, lastDay)) || 1;

    // Income
    add("income", "salary", rupees(1_42_500), "Monthly salary · Halcyon Systems", 1);
    if (chance(0.6)) {
      add(
        "income",
        "freelance",
        rupees(between(15_000, 42_000) / 500) * 500,
        pick(["Brand kit for a café client", "Landing page build", "Dashboard UI audit", "Mobile app screens"]),
      );
    }
    if (monthIndex % 3 === 1) add("income", "investments", rupees(between(1_200, 3_600)), "Mutual fund dividend");
    if (chance(0.3)) add("income", "refunds", rupees(between(700, 2_400)), "Refund · returned order");

    // Fixed costs
    add("expense", "housing", rupees(32_000), "Rent · 2BHK, Indiranagar", 3);
    add("expense", "housing", rupees(3_500), "Society maintenance", 5);
    add("expense", "utilities", rupees(between(1_700, 3_300)), "Electricity bill", 8);
    add("expense", "utilities", rupees(999), "Fibre broadband", 12);
    add("expense", "utilities", rupees(599), "Mobile postpaid", 15);
    add("expense", "utilities", rupees(between(450, 800)), "Cooking gas refill", randomDay());
    add("expense", "health", rupees(1_800), "Gym membership", 2);
    add("expense", "subscriptions", rupees(649), "Video streaming plan", 6);
    add("expense", "subscriptions", rupees(119), "Music streaming", 9);
    add("expense", "subscriptions", rupees(210), "Cloud storage 200 GB", 18);
    if (monthIndex % 2 === 0) add("expense", "subscriptions", rupees(299), "Digital newspaper");

    // Groceries: a weekly shop plus top-ups
    for (let week = 0; week < 4; week++) {
      add("expense", "groceries", Math.round(between(1_900, 3_700) * 100), "Weekly groceries", week * 7 + 2 + Math.floor(rand() * 3));
    }
    for (let i = 0; i < 3; i++) {
      add("expense", "groceries", Math.round(between(220, 640) * 100), pick(["Vegetables & fruit", "Milk & bread", "Pantry top-up"]));
    }

    // Dining
    const meals = 5 + Math.floor(rand() * 4);
    for (let i = 0; i < meals; i++) {
      add(
        "expense",
        "dining",
        rupees(between(280, 2_400)),
        pick(["Dinner with friends", "Filter coffee & dosa", "Lunch delivery", "Biryani night", "Team lunch", "Brunch"]),
      );
    }
    if (isDecember) add("expense", "dining", rupees(3_400), "Year-end dinner party", Math.min(20, lastDay));

    // Transport
    add("expense", "transport", rupees(500), "Metro card top-up", 4);
    add("expense", "transport", rupees(500), "Metro card top-up", 19);
    for (let i = 0; i < 4 + Math.floor(rand() * 4); i++) {
      add("expense", "transport", rupees(between(160, 620)), pick(["Cab to airport road", "Auto ride", "Cab home"]));
    }
    add("expense", "transport", rupees(between(1_800, 2_400)), "Scooter fuel");

    // Discretionary
    for (let i = 0; i < 1 + Math.floor(rand() * 3); i++) {
      add("expense", "shopping", rupees(between(800, 5_800)), pick(["Running shoes", "Kitchen essentials", "Books", "Desk lamp", "Cotton kurtas"]));
    }
    if (isDecember) {
      add("expense", "shopping", rupees(4_800), "Gifts for family", Math.min(14, lastDay));
      add("expense", "shopping", rupees(3_900), "Winter jacket", Math.min(10, lastDay));
    }
    for (let i = 0; i < 1 + Math.floor(rand() * 3); i++) {
      add("expense", "entertainment", rupees(between(300, 1_600)), pick(["Movie tickets", "Stand-up comedy show", "Board game café", "Concert tickets"]));
    }
    if (chance(0.5)) add("expense", "health", rupees(between(350, 2_100)), pick(["Pharmacy", "Dental check-up", "Physiotherapy session"]));
    if (chance(0.35)) add("expense", "other-expense", rupees(between(1_000, 3_500)), pick(["Wedding gift", "Donation", "Haircut & grooming"]));
    if (monthIndex === 2) {
      add("expense", "travel", rupees(14_800), "Flights · weekend in Goa", 9);
      add("expense", "travel", rupees(11_200), "Beach-side stay, 3 nights", 11);
    }
    if (monthIndex === 4) add("expense", "education", rupees(3_499), "Online course · data visualisation", 7);
  }

  return {
    version: 1,
    currency: "INR",
    transactions,
    budgets: SEED_BUDGETS.map((b) => ({ ...b })),
  };
}
