export interface ApprovedAnalogy {
  id: string;
  conceptId: string;
  text: string;
}

export interface ApprovedQuestion {
  id: string;
  conceptId: string;
  text: string;
}

export const APPROVED_ANALOGIES: readonly ApprovedAnalogy[] = [
  {
    id: 'ana_eq_1',
    conceptId: 'equal_horizon_total',
    text: 'Comparing one month of instalments to a full upfront price is like comparing one slice of rent to buying a full year of stay. Always line up the same end date before choosing.',
  },
  {
    id: 'ana_eq_2',
    conceptId: 'equal_horizon_total',
    text: 'Recurring charges are quiet stairs: each step looks small, yet twelve steps add up to the whole staircase.',
  },
  {
    id: 'ana_tim_1',
    conceptId: 'timing_minimum',
    text: 'A bridge must hold the heaviest truck that crosses it, not the average weight over the week. Your balance must survive its lowest day, not just the end of the month.',
  },
  {
    id: 'ana_tim_2',
    conceptId: 'timing_minimum',
    text: 'A refund arriving on Friday does not help you pay a deposit that is due on Thursday.',
  },
  {
    id: 'ana_water_1',
    conceptId: 'stock_flow',
    text: 'A tank cannot remember water that spilled over the rim yesterday. Capacity caps every inflow before you can spend it.',
  },
  {
    id: 'ana_news_1',
    conceptId: 'base_rate',
    text: 'When most stories in an archive are true, even a small false-alarm rate can fill the review queue with true stories.',
  },
  {
    id: 'ana_biz_1',
    conceptId: 'contribution_margin',
    text: 'Cash in the register is revenue, not profit. Every printed sheet carries variable cost, and the shop pays rent before selling sheet one.',
  },
  {
    id: 'ana_energy_1',
    conceptId: 'peak_vs_total',
    text: 'Five litres of capacity over five hours cannot pass through a pipe that only holds one litre at a time.',
  },
];

export const APPROVED_QUESTIONS: readonly ApprovedQuestion[] = [
  {
    id: 'q_eq_1',
    conceptId: 'equal_horizon_total',
    text: 'If the same payment continues every month through December, how many months are included?',
  },
  {
    id: 'q_tim_1',
    conceptId: 'timing_minimum',
    text: 'What is the lowest level reached right before the next inflow arrives?',
  },
  {
    id: 'q_water_1',
    conceptId: 'stock_flow',
    text: 'How much inflow exceeds the tank rim before today’s withdrawal begins?',
  },
  {
    id: 'q_news_1',
    conceptId: 'base_rate',
    text: 'Of the stories inside the flagged queue, what share are actually false?',
  },
  {
    id: 'q_biz_1',
    conceptId: 'contribution_margin',
    text: 'How much money remains after subtracting both variable cost per printed sheet and the daily fixed cost?',
  },
  {
    id: 'q_energy_1',
    conceptId: 'peak_vs_total',
    text: 'Which single hour hits the supply ceiling first when the extra 2 kW load is added?',
  },
];

export function getAuthoredExplanation(conceptId: string): {
  analogy: ApprovedAnalogy;
  question: ApprovedQuestion;
  source: 'authored';
} {
  const analogy =
    APPROVED_ANALOGIES.find((a) => a.conceptId === conceptId) ?? APPROVED_ANALOGIES[0]!;
  const question =
    APPROVED_QUESTIONS.find((q) => q.conceptId === conceptId) ?? APPROVED_QUESTIONS[0]!;
  return { analogy, question, source: 'authored' };
}
