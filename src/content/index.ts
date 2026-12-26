import { asItemId, type AssessmentItem, type LabId } from '@/domain/types';
import { SALARY_LAB_PACKAGE } from './salaryContent';
import {
  WATER_LAB_PACKAGE,
  NEWS_LAB_PACKAGE,
  BUSINESS_LAB_PACKAGE,
  ENERGY_LAB_PACKAGE,
} from './additionalLabsContent';
import type { LabPackageContent } from './schema';

export const LAB_PACKAGES: Record<LabId, LabPackageContent> = {
  salary: SALARY_LAB_PACKAGE,
  water: WATER_LAB_PACKAGE,
  news: NEWS_LAB_PACKAGE,
  business: BUSINESS_LAB_PACKAGE,
  energy: ENERGY_LAB_PACKAGE,
};

export const LAB_ORDER: readonly LabId[] = ['salary', 'water', 'news', 'business', 'energy'];

export function getLabPackage(labId: LabId): LabPackageContent {
  return LAB_PACKAGES[labId];
}

export function getItemsForForm(
  labId: LabId,
  form: 'A' | 'B' | 'C',
  includeApplied = true
): AssessmentItem[] {
  return LAB_PACKAGES[labId].items
    .filter((item) => item.form === form && (includeApplied || !item.isApplied))
    .map((item) => ({ ...item, id: asItemId(item.id) }));
}
