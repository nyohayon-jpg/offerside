// The true cost of an offer over four years. Ordinary arithmetic, no AI.

const YEARS = 4;

export interface TrueCostInput {
  cost_per_year: number;
  extras_per_year: number;
  athletic_per_year: number;
  academic_per_year: number;
  other_aid_per_year: number;
  years_guaranteed: number | null; // null = the offer doesn't say
  cost_growth_pct: number;
}

export interface TrueCost {
  years: { year: number; cost: number; renewed: number; notRenewed: number }[];
  aidPerYear: number;
  // What the family pays over four years...
  totalRenewed: number; // ...if the scholarships continue every year
  totalNotRenewed: number; // ...if they stop when the promise ends
  // How many years of scholarship the "not renewed" case counts.
  promisedYears: number;
}

export function trueCost(offer: TrueCostInput): TrueCost {
  const aidPerYear =
    offer.athletic_per_year + offer.academic_per_year + offer.other_aid_per_year;
  // If the offer doesn't say, be careful: count on the first year only.
  const promisedYears = offer.years_guaranteed ?? 1;

  const years = [];
  let totalRenewed = 0;
  let totalNotRenewed = 0;
  for (let year = 1; year <= YEARS; year++) {
    const growth = Math.pow(1 + offer.cost_growth_pct / 100, year - 1);
    const cost = (offer.cost_per_year + offer.extras_per_year) * growth;
    // A scholarship can't make the cost less than zero.
    const renewed = Math.max(cost - aidPerYear, 0);
    const notRenewed = year <= promisedYears ? renewed : cost;
    totalRenewed += renewed;
    totalNotRenewed += notRenewed;
    years.push({ year, cost, renewed, notRenewed });
  }
  return { years, aidPerYear, totalRenewed, totalNotRenewed, promisedYears };
}

// Positive = money missing. Negative = money left over.
export function shortfall(total: number, budgetPerYear: number): number {
  return total - budgetPerYear * YEARS;
}
