export type PayrollInput = {
  grossPay: number;
  taxableNonCashBenefits: number;
  mortgageInterest: number;
  qualifyingInsurancePremiums: number;
  otherPostTaxDeductions: number;
};

export type PayrollResult = {
  grossPay: number;
  taxablePay: number;
  paye: number;
  nssfTierI: number;
  nssfTierII: number;
  shif: number;
  housingLevy: number;
  employeePension: number;
  postRetirementMedicalFund: number;
  staffBenevolentFund: number;
  otherPostTaxDeductions: number;
  insuranceRelief: number;
  personalRelief: number;
  totalDeductions: number;
  netPay: number;
};

export const workplaceRates = {
  employeePension: 0.09,
  postRetirementMedicalFund: 0.0225,
  staffBenevolentFund: 500,
  nssfRate: 0.06,
  nssfTierILimit: 9_000,
  nssfUpperEarningsLimit: 72_000,
  shifRate: 0.0275,
  shifMinimum: 300,
  housingLevyRate: 0.015,
} as const;

const PERSONAL_RELIEF = 2_400;
const PENSION_TAX_DEDUCTION_LIMIT = 30_000;
const POST_RETIREMENT_MEDICAL_TAX_DEDUCTION_LIMIT = 15_000;
const MORTGAGE_INTEREST_TAX_DEDUCTION_LIMIT = 30_000;
const INSURANCE_RELIEF_RATE = 0.15;
const INSURANCE_RELIEF_LIMIT = 5_000;

function assertNonNegativeFinite(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite, non-negative amount.`);
  }
}

function roundToShilling(amount: number): number {
  return Math.round(amount);
}

function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function sumPayItems(amounts: readonly number[]): number {
  amounts.forEach((amount, index) =>
    assertNonNegativeFinite(`Pay item ${index + 1}`, amount),
  );
  return roundToCents(amounts.reduce((total, amount) => total + amount, 0));
}

export function calculatePaye(taxablePay: number, insurancePremiums = 0): {
  tax: number;
  insuranceRelief: number;
  personalRelief: number;
} {
  assertNonNegativeFinite("Taxable pay", taxablePay);
  assertNonNegativeFinite("Qualifying insurance premiums", insurancePremiums);

  let tax = 0;
  let remainingPay = Math.round(taxablePay);
  const bands = [
    { limit: 24_000, rate: 0.1 },
    { limit: 8_333, rate: 0.25 },
    { limit: 467_667, rate: 0.3 },
    { limit: 300_000, rate: 0.325 },
  ];

  for (const band of bands) {
    const taxableInBand = Math.min(remainingPay, band.limit);
    tax += taxableInBand * band.rate;
    remainingPay -= taxableInBand;
    if (remainingPay <= 0) break;
  }

  if (remainingPay > 0) tax += remainingPay * 0.35;

  const personalRelief = PERSONAL_RELIEF;
  const insuranceRelief = roundToCents(
    Math.min(
      insurancePremiums * INSURANCE_RELIEF_RATE,
      INSURANCE_RELIEF_LIMIT,
    ),
  );

  return {
    tax: roundToCents(Math.max(0, tax - personalRelief - insuranceRelief)),
    insuranceRelief,
    personalRelief,
  };
}

export function calculatePayroll(input: PayrollInput): PayrollResult {
  for (const [name, value] of Object.entries(input)) {
    assertNonNegativeFinite(name, value);
  }

  const grossPay = roundToCents(input.grossPay);
  const nssfPensionablePay = Math.min(
    grossPay,
    workplaceRates.nssfUpperEarningsLimit,
  );
  const nssfTierI = roundToShilling(
    Math.min(nssfPensionablePay, workplaceRates.nssfTierILimit) *
      workplaceRates.nssfRate,
  );
  const nssfTierII = roundToShilling(
    Math.max(0, nssfPensionablePay - workplaceRates.nssfTierILimit) *
      workplaceRates.nssfRate,
  );
  const nssfTotal = nssfTierI + nssfTierII;

  const shif =
    grossPay > 0
      ? Math.max(
          workplaceRates.shifMinimum,
          roundToShilling(grossPay * workplaceRates.shifRate),
        )
      : 0;
  const housingLevy = roundToShilling(
    grossPay * workplaceRates.housingLevyRate,
  );
  const employeePension = roundToShilling(
    grossPay * workplaceRates.employeePension,
  );
  const postRetirementMedicalFund = roundToShilling(
    grossPay * workplaceRates.postRetirementMedicalFund,
  );
  const taxablePension = Math.min(
    employeePension,
    PENSION_TAX_DEDUCTION_LIMIT,
  );
  const taxablePostRetirementMedical = Math.min(
    postRetirementMedicalFund,
    POST_RETIREMENT_MEDICAL_TAX_DEDUCTION_LIMIT,
  );
  const taxableMortgageInterest = Math.min(
    input.mortgageInterest,
    MORTGAGE_INTEREST_TAX_DEDUCTION_LIMIT,
  );
  const taxablePay = roundToCents(
    Math.max(
      0,
      grossPay +
        input.taxableNonCashBenefits -
        nssfTotal -
        shif -
        housingLevy -
        taxablePension -
        taxablePostRetirementMedical -
        taxableMortgageInterest,
    ),
  );
  const payeResult = calculatePaye(
    taxablePay,
    input.qualifyingInsurancePremiums,
  );
  const paye = payeResult.tax;
  const staffBenevolentFund =
    grossPay > 0 ? workplaceRates.staffBenevolentFund : 0;
  const totalDeductions = roundToCents(
    paye +
      nssfTotal +
      shif +
      housingLevy +
      employeePension +
      postRetirementMedicalFund +
      staffBenevolentFund +
      input.otherPostTaxDeductions,
  );

  return {
    grossPay,
    taxablePay,
    paye,
    nssfTierI,
    nssfTierII,
    shif,
    housingLevy,
    employeePension,
    postRetirementMedicalFund,
    staffBenevolentFund,
    otherPostTaxDeductions: input.otherPostTaxDeductions,
    insuranceRelief: payeResult.insuranceRelief,
    personalRelief: payeResult.personalRelief,
    totalDeductions,
    netPay: roundToCents(grossPay - totalDeductions),
  };
}
