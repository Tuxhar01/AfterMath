import { asItemId, type AssessmentItem, type LabId } from '@/domain/types';

/**
 * Dedicated practice / probe / retry item bank (form: 'practice').
 * Strictly separated from baseline (A/B), transfer (B/A), and delayed retention (C)
 * so practicing inside Repair NEVER exposes an upcoming scored assessment item.
 */
export const PRACTICE_RETRY_ITEMS: readonly AssessmentItem[] = [
  {
    id: asItemId('prac-sal-eq-1'),
    lab: 'salary',
    concept: 'equal_horizon_total',
    conceptLabel: 'Equal-horizon total',
    prompt: 'A gym membership charges ₹1,200/month for 6 months or ₹6,500 upfront for 6 months. How much is paid in total under the monthly plan?',
    unit: '₹',
    options: ['1200', '6000', '7200', '6500'],
    key: '7200',
    reasons: {
      r_mult: 'Multiply ₹1,200 by all 6 months = ₹7,200 before comparing with ₹6,500.',
      r_one: 'Compare just one month (₹1,200).',
      r_off: 'Multiply one month too few (5 × ₹1,200).',
      r_add: 'Compare against the upfront price without multiplying.',
    },
    correctReason: 'r_mult',
    misconceptionByReason: { r_one: 'single_period', r_off: 'off_by_one', r_add: 'add_not_multiply' },
    worked: '6 × ₹1,200 = ₹7,200 total (₹700 more than the ₹6,500 upfront plan).',
    form: 'practice',
  },
  {
    id: asItemId('prac-sal-tim-1'),
    lab: 'salary',
    concept: 'timing_minimum',
    conceptLabel: 'Timing of available resources',
    prompt: 'A wallet holds ₹5,000. A ₹4,200 rent payment leaves on Tuesday, then a ₹3,000 refund arrives on Friday. What is the lowest balance during the week?',
    unit: '₹',
    options: ['800', '3800', '5000', '0'],
    key: '800',
    reasons: {
      r_min: 'Subtract Tuesday’s ₹4,200 first (₹5,000 − ₹4,200 = ₹800) before Friday’s refund.',
      r_final: 'Use the ending balance after Friday (₹3,800).',
      r_start: 'Use the starting balance (₹5,000).',
      r_zero: 'Assume the wallet drops to ₹0.',
    },
    correctReason: 'r_min',
    misconceptionByReason: { r_final: 'final_not_min', r_start: 'single_period', r_zero: 'final_not_min' },
    worked: '₹5,000 − ₹4,200 = ₹800 on Tuesday (lowest point), then +₹3,000 = ₹3,800 on Friday.',
    form: 'practice',
  },
  {
    id: asItemId('prac-wat-1'),
    lab: 'water',
    concept: 'stock_flow',
    conceptLabel: 'Stock and capacity overflow',
    prompt: 'A 250 L tank currently holds 210 L. Rain adds 80 L, then 70 L is drawn for cleaning. How much remains?',
    unit: 'L',
    options: ['180', '220', '250', '140'],
    key: '180',
    reasons: {
      r_cap: 'Cap at 250 L (40 L spills over), then subtract 70 L = 180 L.',
      r_nocap: 'Keep all 290 L, then subtract 70 L = 220 L.',
      r_full: 'Assume the tank stays full at 250 L.',
    },
    correctReason: 'r_cap',
    misconceptionByReason: { r_nocap: 'ignore_capacity', r_full: 'ignore_capacity' },
    worked: 'min(210 + 80, 250) = 250 L (40 L overflow); 250 − 70 = 180 L.',
    form: 'practice',
  },
  {
    id: asItemId('prac-new-1'),
    lab: 'news',
    concept: 'base_rate',
    conceptLabel: 'Base rates & precision',
    prompt: 'A detector checks 1,000 emails (50 phishing, 950 safe). It flags 40 phishing and 120 safe emails. What share of flagged emails are actually phishing?',
    unit: '%',
    options: ['25', '80', '4', '40'],
    key: '25',
    reasons: {
      r_prec: 'Divide flagged phishing (40) by total flagged (160) = 25%.',
      r_rec: 'Divide flagged phishing (40) by all phishing (50) = 80%.',
      r_prev: 'Use overall archive rate (5%).',
    },
    correctReason: 'r_prec',
    misconceptionByReason: { r_rec: 'precision_as_recall', r_prev: 'single_period' },
    worked: '40 / (40 + 120) = 40 / 160 = 25%.',
    form: 'practice',
  },
  {
    id: asItemId('prac-biz-1'),
    lab: 'business',
    concept: 'contribution_margin',
    conceptLabel: 'Contribution margin & profit',
    prompt: 'A lemonade cart sells cups at ₹20, variable cost ₹10 per cup made, fixed ₹100/day. You make 20 cups and sell 14. What is profit?',
    unit: '₹',
    options: ['-20', '280', '40', '80'],
    key: '-20',
    reasons: {
      r_prof: 'Revenue 14×20 (₹280) − variable 20×10 (₹200) − fixed ₹100 = −₹20.',
      r_sales: 'Use sales revenue ₹280.',
      r_soldonly: 'Subtract variable cost only for the 14 sold.',
    },
    correctReason: 'r_prof',
    misconceptionByReason: { r_sales: 'sales_as_profit', r_soldonly: 'sales_as_profit' },
    worked: '14×20 − 20×10 − 100 = 280 − 200 − 100 = −₹20.',
    form: 'practice',
  },
  {
    id: asItemId('prac-eng-1'),
    lab: 'energy',
    concept: 'peak_vs_total',
    conceptLabel: 'Peak capacity vs total energy',
    prompt: 'A feeder supports 6 kW per hour (18 kWh over 3 h). Hourly requests are [3, 8, 4] kW. How many kWh go unmet?',
    unit: 'kWh',
    options: ['2', '0', '3', '1'],
    key: '2',
    reasons: {
      r_peak: 'Hour 2 exceeds 6 kW by 2 kW even though total is 15 ≤ 18 kWh.',
      r_total: '15 kWh ≤ 18 kWh total so nothing goes unmet.',
      r_avg: 'Average is 5 kW ≤ 6 kW.',
    },
    correctReason: 'r_peak',
    misconceptionByReason: { r_total: 'total_as_peak', r_avg: 'total_as_peak' },
    worked: 'max(0, 8 − 6) = 2 kWh unmet.',
    form: 'practice',
  },
];

export function getPracticeRetryItem(lab: LabId, concept: string): AssessmentItem | null {
  return PRACTICE_RETRY_ITEMS.find((i) => i.lab === lab && i.concept === concept) ?? null;
}
