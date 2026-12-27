export const BUS_FEE = 3600;

export interface FeeInputs {
  perCredit: string;
  credits: string;
  waiver: string;
  lab: string;
}

export type FeeErrors = Partial<Record<keyof FeeInputs, string>>;

const REQUIRED = {
  perCredit: 'Enter your fee per credit.',
  credits: 'Enter your credits.',
  waiver: 'Enter your waiver, or 0 if you have none.',
};

/** The inputs only accept digits and one dot, so a lone dot is the only thing that isn't a number. */
export function validate(inputs: FeeInputs): FeeErrors {
  const errors: FeeErrors = {};
  for (const name of ['perCredit', 'credits', 'waiver'] as const) {
    if (!inputs[name]) errors[name] = REQUIRED[name];
    else if (isNaN(parseFloat(inputs[name]))) errors[name] = 'Enter a number.';
  }
  if (parseFloat(inputs.waiver) > 100) errors.waiver = 'The waiver must be between 0 and 100.';
  if (inputs.lab && isNaN(parseFloat(inputs.lab))) errors.lab = 'Enter a number.';
  return errors;
}

export function calculateFees(inputs: FeeInputs, bus: boolean) {
  const lab = parseFloat(inputs.lab) || 0;
  const busFee = bus ? BUS_FEE : 0;
  const tuition = parseFloat(inputs.perCredit) * parseFloat(inputs.credits);
  const total = ((100 - parseFloat(inputs.waiver)) / 100) * tuition + lab + busFee;

  const full = tuition + lab + busFee;
  const first = Math.min(total, 0.4 * full);
  const second = Math.min(total - first, 0.3 * full);
  const third = Math.max(0, total - first - second);
  return { total, installments: [first, second, third] };
}
