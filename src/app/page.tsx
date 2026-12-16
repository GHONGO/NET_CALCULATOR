"use client";

import { useState } from "react";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import {
  calculatePayroll,
  sumPayItems,
  type PayrollInput,
  type PayrollResult,
} from "@/lib/payroll";

type FormValues = Omit<
  Record<keyof PayrollInput, string>,
  "otherPostTaxDeductions"
>;
type PayMode = "gross" | "itemized";
type NamedAmount = { id: string; title: string; amount: string };

const initialValues: FormValues = {
  grossPay: "",
  taxableNonCashBenefits: "0",
  mortgageInterest: "0",
  qualifyingInsurancePremiums: "0",
};
const initialEarnings: NamedAmount[] = [
  { id: "basic-salary", title: "Basic salary", amount: "" },
];

const money = new Intl.NumberFormat("en-KE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatCurrency(amount: number): string {
  return `KSh ${money.format(amount)}`;
}

function parseFormValues(
  values: FormValues,
  grossPay: number,
  deductions: NamedAmount[],
): PayrollInput {
  return {
    grossPay,
    taxableNonCashBenefits: Number(values.taxableNonCashBenefits || 0),
    mortgageInterest: Number(values.mortgageInterest || 0),
    qualifyingInsurancePremiums: Number(
      values.qualifyingInsurancePremiums || 0,
    ),
    otherPostTaxDeductions: sumPayItems(
      deductions.map((deduction) => Number(deduction.amount || 0)),
    ),
  };
}

function MoneyField({
  id,
  label,
  value,
  onChange,
  required = false,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <span aria-hidden="true">KSh</span>
        <input
          id={id}
          name={id}
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          placeholder="0.00"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
        />
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

function addNamedAmount(items: NamedAmount[]): NamedAmount[] {
  return [
    ...items,
    {
      id: crypto.randomUUID(),
      title: "",
      amount: "",
    },
  ];
}

function NamedAmountRow({
  item,
  titleLabel,
  onChange,
  onRemove,
}: {
  item: NamedAmount;
  titleLabel: string;
  onChange: (field: "title" | "amount", value: string) => void;
  onRemove?: () => void;
}) {
  return (
    <div className="named-amount-row">
      <div className="named-amount-fields">
        <div className="form-group">
          <label htmlFor={`${item.id}-title`}>{titleLabel}</label>
          <input
            className="text-input"
            id={`${item.id}-title`}
            value={item.title}
            onChange={(event) => onChange("title", event.target.value)}
            placeholder={
              titleLabel === "Deduction description"
                ? "e.g. Union dues"
                : "e.g. House allowance"
            }
            maxLength={60}
            required
          />
        </div>
        <MoneyField
          id={`${item.id}-amount`}
          label="Monthly amount"
          value={item.amount}
          onChange={(value) => onChange("amount", value)}
          required
        />
      </div>
      {onRemove && (
        <button
          className="remove-item-button"
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${item.title || titleLabel.toLowerCase()}`}
        >
          Remove
        </button>
      )}
    </div>
  );
}

function ResultRow({
  label,
  amount,
}: {
  label: string;
  amount: number;
}) {
  return (
    <div className="result-row">
      <span>{label}</span>
      <strong>{formatCurrency(amount)}</strong>
    </div>
  );
}

export default function Home() {
  const [values, setValues] = useState(initialValues);
  const [payMode, setPayMode] = useState<PayMode>("gross");
  const [earnings, setEarnings] = useState(initialEarnings);
  const [deductions, setDeductions] = useState<NamedAmount[]>([]);
  const [result, setResult] = useState<PayrollResult | null>(null);

  function updateField(key: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setResult(null);
  }

  function updateNamedAmount(
    setter: Dispatch<SetStateAction<NamedAmount[]>>,
    id: string,
    field: "title" | "amount",
    value: string,
  ) {
    setter((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
    setResult(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const grossPay =
      payMode === "gross"
        ? Number(values.grossPay || 0)
        : sumPayItems(earnings.map((earning) => Number(earning.amount || 0)));
    setResult(calculatePayroll(parseFormValues(values, grossPay, deductions)));
  }

  return (
    <main className="page-shell">
      <header className="hero">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="flag" aria-hidden="true">
              🇰🇪
            </span>
            Kenya payroll
          </div>
          <h1>Know what you take home.</h1>
          <p>
            A clear monthly estimate using Kenyan statutory deductions and your
            workplace contribution structure.
          </p>
          <div className="privacy-note">
            <span aria-hidden="true">●</span> Your salary figures stay in this
            browser.
          </div>
        </div>
        <div className="hero-mark" aria-hidden="true">
          <span>KSh</span>
          <strong>PAY</strong>
        </div>
      </header>

      <div className="content-grid">
        <form className="calculator-card" onSubmit={handleSubmit}>
          <div className="card-heading">
            <div>
              <span className="section-kicker">MONTHLY ESTIMATE</span>
              <h2>Enter your pay details</h2>
            </div>
            <span className="step-badge">01</span>
          </div>

          <section className="form-section" aria-labelledby="earnings-heading">
            <div className="section-title">
              <span className="section-icon" aria-hidden="true">
                +
              </span>
              <div>
                <h3 id="earnings-heading">Monthly earnings</h3>
                <p>Approximate with a total or itemize your earnings.</p>
              </div>
            </div>
            <fieldset className="pay-mode-control">
              <legend>How would you like to enter pay?</legend>
              <label
                className={
                  payMode === "gross" ? "mode-option selected" : "mode-option"
                }
              >
                <input
                  type="radio"
                  name="payMode"
                  value="gross"
                  checked={payMode === "gross"}
                  onChange={() => {
                    setPayMode("gross");
                    setResult(null);
                  }}
                />
                <span>
                  <strong>Gross pay only</strong>
                  <small>Quick estimate when you know only the total.</small>
                </span>
              </label>
              <label
                className={
                  payMode === "itemized"
                    ? "mode-option selected"
                    : "mode-option"
                }
              >
                <input
                  type="radio"
                  name="payMode"
                  value="itemized"
                  checked={payMode === "itemized"}
                  onChange={() => {
                    setPayMode("itemized");
                    setResult(null);
                  }}
                />
                <span>
                  <strong>Itemize earnings</strong>
                  <small>Add a title and amount for each pay item.</small>
                </span>
              </label>
            </fieldset>

            {payMode === "gross" ? (
              <div className="gross-input">
                <MoneyField
                  id="grossPay"
                  label="Monthly gross pay"
                  value={values.grossPay}
                  onChange={(value) => updateField("grossPay", value)}
                  required
                  hint="Enter your total monthly gross. Allowances are included in this amount."
                />
              </div>
            ) : (
              <div className="named-amount-list">
                {earnings.map((item) => (
                  <NamedAmountRow
                    key={item.id}
                    item={item}
                    titleLabel="Earning or allowance"
                    onChange={(field, value) =>
                      updateNamedAmount(
                        setEarnings,
                        item.id,
                        field,
                        value,
                      )
                    }
                    onRemove={
                      earnings.length > 1
                        ? () => {
                          setEarnings((current) =>
                            current.filter((entry) => entry.id !== item.id),
                          );
                          setResult(null);
                        }
                        : undefined
                    }
                  />
                ))}
                <button
                  className="add-item-button"
                  type="button"
                  onClick={() =>
                    setEarnings((current) => addNamedAmount(current))
                  }
                >
                  <span aria-hidden="true">+</span> Add earning or allowance
                </button>
              </div>
            )}

            <div className="field-grid benefits-grid">
              <MoneyField
                id="taxableNonCashBenefits"
                label="Taxable non-cash benefits"
                value={values.taxableNonCashBenefits}
                onChange={(value) =>
                  updateField("taxableNonCashBenefits", value)
                }
                hint="Optional taxable benefit value."
              />
            </div>
          </section>

          <section
            className="form-section extra-section"
            aria-labelledby="extra-heading"
          >
            <div className="section-title">
              <span className="section-icon secondary-icon" aria-hidden="true">
                −
              </span>
              <div>
                <h3 id="extra-heading">Other tax or payroll items</h3>
                <p>Optional amounts that may change your estimate.</p>
              </div>
            </div>
            <div className="field-grid">
              <MoneyField
                id="mortgageInterest"
                label="Qualifying mortgage interest"
                value={values.mortgageInterest}
                onChange={(value) => updateField("mortgageInterest", value)}
                hint="Tax deduction capped at KSh 30,000 per month."
              />
              <MoneyField
                id="qualifyingInsurancePremiums"
                label="Qualifying insurance premiums"
                value={values.qualifyingInsurancePremiums}
                onChange={(value) =>
                  updateField("qualifyingInsurancePremiums", value)
                }
                hint="Insurance relief is 15%, capped at KSh 5,000 monthly."
              />
            </div>
            <div className="named-amount-list deduction-list">
              <h4>Other post-tax deductions</h4>
              <p className="field-hint">
                Add optional deductions by name. Do not include the Rukisha
                salary advance.
              </p>
              {deductions.map((item) => (
                <NamedAmountRow
                  key={item.id}
                  item={item}
                  titleLabel="Deduction description"
                  onChange={(field, value) =>
                    updateNamedAmount(setDeductions, item.id, field, value)
                  }
                  onRemove={() => {
                    setDeductions((current) =>
                      current.filter((entry) => entry.id !== item.id),
                    );
                    setResult(null);
                  }}
                />
              ))}
              <button
                className="add-item-button"
                type="button"
                onClick={() =>
                  setDeductions((current) => addNamedAmount(current))
                }
              >
                <span aria-hidden="true">+</span> Add deduction
              </button>
            </div>
          </section>

          <button className="calculate-button" type="submit">
            Calculate take-home pay <span aria-hidden="true">→</span>
          </button>
          <p className="form-disclaimer">
            This estimate applies the workplace rates shown below. Check your
            latest payslip and current KRA guidance for your circumstances.
          </p>
        </form>

        <aside className="side-column">
          <section className="policy-card">
            <span className="section-kicker">BUILT AROUND YOUR PAYSLIP</span>
            <h2>Workplace deductions included</h2>
            <ul className="policy-list">
              <li>
                <span>Employee pension</span>
                <strong>9% of gross</strong>
              </li>
              <li>
                <span>Post-retirement medical fund</span>
                <strong>2.25% of gross</strong>
              </li>
              <li>
                <span>Staff Benevolent Fund</span>
                <strong>KSh 500</strong>
              </li>
              <li>
                <span>NSSF</span>
                <strong>6% · Tier I &amp; II</strong>
              </li>
              <li>
                <span>SHIF</span>
                <strong>2.75% of gross</strong>
              </li>
              <li>
                <span>Affordable Housing Levy</span>
                <strong>1.5% of gross</strong>
              </li>
            </ul>
            <p className="policy-footnote">
              The Rukisha salary advance is excluded. Percentage contributions
              are rounded to the nearest shilling to match the payslips.
            </p>
          </section>

          {result ? (
            <section className="results-card" aria-live="polite">
              <div className="results-heading">
                <div>
                  <span className="section-kicker">YOUR BREAKDOWN</span>
                  <h2>Monthly estimate</h2>
                </div>
                <span className="result-check" aria-hidden="true">
                  ✓
                </span>
              </div>
              <ResultRow label="Gross cash pay" amount={result.grossPay} />
              {payMode === "itemized" &&
                <>
                  <p className="result-group-label">EARNINGS</p>
                  {earnings.map((item) => (
                    <ResultRow
                      key={item.id}
                      label={item.title}
                      amount={Number(item.amount || 0)}
                    />
                  ))}
                </>}
              <ResultRow label="Taxable pay" amount={result.taxablePay} />
              <div className="result-divider" />
              <ResultRow label="PAYE after relief" amount={result.paye} />
              <ResultRow label="NSSF Tier I" amount={result.nssfTierI} />
              <ResultRow label="NSSF Tier II" amount={result.nssfTierII} />
              <ResultRow label="SHIF" amount={result.shif} />
              <ResultRow label="Housing Levy" amount={result.housingLevy} />
              <ResultRow
                label="Employee pension"
                amount={result.employeePension}
              />
              <ResultRow
                label="Post-retirement medical fund"
                amount={result.postRetirementMedicalFund}
              />
              <ResultRow
                label="Staff Benevolent Fund"
                amount={result.staffBenevolentFund}
              />
              {deductions.length > 0 && (
                <>
                  <p className="result-group-label">OTHER DEDUCTIONS</p>
                  {deductions.map((item) => (
                    <ResultRow
                      key={item.id}
                      label={item.title}
                      amount={-Number(item.amount || 0)}
                    />
                  ))}
                </>
              )}
              <div className="result-divider" />
              <ResultRow
                label="Total deductions"
                amount={result.totalDeductions}
              />
              <div className="net-pay">
                <span>NET TAKE-HOME</span>
                <strong>{formatCurrency(result.netPay)}</strong>
              </div>
            </section>
          ) : (
            <section className="empty-results">
              <span className="empty-icon" aria-hidden="true">
                ↗
              </span>
              <h2>Your breakdown will appear here</h2>
              <p>
                Enter your monthly pay and calculate to see each deduction
                before your estimated take-home.
              </p>
            </section>
          )}
        </aside>
      </div>

      <footer className="page-footer">
        <span>Kenyan Net Pay Calculator</span>
        <span>For planning purposes only · Not tax or payroll advice</span>
      </footer>
    </main>
  );
}
