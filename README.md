# Kenyan Net Pay Calculator

A client-side Next.js calculator for estimating monthly take-home pay in Kenya. It applies the Kenyan PAYE bands and statutory deductions, together with the recurring pension, post-retirement medical, and staff benevolent contributions identified in the supplied September-November 2026 payslips. The Rukisha salary advance is intentionally excluded.

The calculator does not save salary details or send them to a server. It is an estimate, not tax or payroll advice.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Use

1. Choose **Gross pay only** for a quick estimate when you know only the total monthly gross (for example, when estimating a new salary after a promotion).
2. Or choose **Itemize earnings** to add basic pay, allowances, bonuses, or other earnings as separately named amounts. The calculator totals these items to determine gross pay.
3. Add taxable non-cash benefits when applicable.
4. Optionally enter qualifying mortgage interest and insurance premiums, or add named post-tax deductions. The Rukisha salary advance is intentionally not included.
5. Select **Calculate take-home pay** to see taxable pay, PAYE, statutory deductions, workplace contributions, named earning items, and estimated net pay.

Both pay-entry modes use the same statutory and workplace deduction rules. Gross-only mode treats the amount entered as gross cash pay; it does not attempt to infer a salary/allowance split.

Workplace rules currently modelled:

- Employee pension contribution: 9% of gross cash pay; pension tax deduction limited to KSh 30,000 monthly.
- Post-retirement medical fund: 2.25% of gross cash pay; tax deduction limited to KSh 15,000 monthly.
- Staff Benevolent Fund: KSh 500 per month, treated as a post-tax deduction.
- NSSF: 6% Tier I and Tier II contributions, using the 2026 KSh 9,000 lower and KSh 72,000 upper earnings limits.
- SHIF: 2.75% of gross cash pay, with the KSh 300 minimum when pay is non-zero.
- Affordable Housing Levy: 1.5% of gross cash pay.
- Percentage-based payroll deductions and taxable pay for PAYE are rounded to the nearest shilling, matching the payslips; PAYE output is kept to cents.
- The Rukisha salary advance is not included.

## Production build

```bash
npm run build
```

For code structure, payroll assumptions, and change guidance, see [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md).

## Reference material

- [Kenya Revenue Authority: PAYE](https://www.kra.go.ke/individual/filing-paying/types-of-taxes/paye) — tax bands, reliefs, and allowable deductions.
- [National Social Security Fund](https://www.nssf.or.ke/) — NSSF scheme and contribution information.
- The workplace-specific contribution rates above are derived from the supplied 2026 payslips, not published as general Kenyan payroll rates.

Payroll rules can change. Review the official sources and your employer's current payroll policy before relying on an estimate.
