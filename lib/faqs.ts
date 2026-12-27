import { GRADE_OPTIONS, GRADE_THRESHOLDS } from '@/lib/marks';
import { siteConfig } from '@/site.config';

export type FaqItem = { q: string; a: string };

/*
 * Each answer opens with the direct answer and makes sense when quoted alone.
 * These feed the visible FAQs, the FAQPage structured data and /llms.txt.
 */

const { price, currency, refundWindowDays } = siteConfig.business;

export const homeFaq: FaqItem[] = [
  {
    q: 'What is SEU CampusMate?',
    a: 'SEU CampusMate is a student-built app for Southeast University in Dhaka, Bangladesh. It puts the class routine, CGPA, bus routes, notices and academic calendar in one Android app, with calculators and search tools on the web.',
  },
  {
    q: 'Is SEU CampusMate free?',
    a: `Yes. The app and all core tools are free. An optional Premium upgrade costs ${currency} ${price} once and removes usage limits. It is not a subscription.`,
  },
  {
    q: 'Can I use CampusMate without an Android phone?',
    a: 'Yes. The CGPA and tuition calculators, exam routine search, bus map, course catalog, cover page generator and other tools run in any web browser at campusmate.app/tools. The class routine, notices and question bank are in the Android app.',
  },
  {
    q: 'How do I find my SEU exam routine?',
    a: 'Open the Exam Routine Finder at campusmate.app/tools/exam-routine and enter your course codes. It shows the date and time of each exam. Always confirm the schedule with your department.',
  },
  {
    q: 'Does CampusMate show Southeast University bus routes?',
    a: 'Yes. The bus map at campusmate.app/bus shows eight routes to Southeast University, with the stops on each one, including routes from Uttara, Mirpur, Gabtoli, Tongi and Nilkhet.',
  },
];

export const pricingFaq: FaqItem[] = [
  {
    q: 'Is CampusMate free to use?',
    a: 'Yes. All core tools are free forever: CGPA and tuition calculators, exam routine search, academic calendar, blood donors, CP leaderboard and hackathons. Premium removes usage limits and unlocks extra features.',
  },
  {
    q: 'What does Premium include?',
    a: 'Unlimited resume builder and cover page PDF exports, unlimited AI assistant messages, unlimited assessment tracking, exam routine PDF export, and priority access to new tools.',
  },
  {
    q: 'How am I billed, and who processes payment?',
    a: `Premium is a one-time purchase of ${currency} ${price} that gives you lifetime access. Payment is processed by Paddle.com, our Merchant of Record, which handles payment, invoicing and applicable taxes. There is no subscription and nothing renews.`,
  },
  {
    q: 'Can I get a refund?',
    a: `Yes. You can request a full refund within ${refundWindowDays} days of your purchase. See our Refund Policy for details.`,
  },
];

const gradeScale = GRADE_OPTIONS.filter((g) => g !== 'F')
  .map((g) => `${g} from ${GRADE_THRESHOLDS[g]}`)
  .join(', ');

export const cgpaFaq: FaqItem[] = [
  {
    q: 'How is CGPA calculated at SEU?',
    a: 'Multiply each course’s grade point by its credits, add the results, then divide by your total credits. For example, a 3-credit course with 4.0 and a 1-credit course with 3.0 give (12 + 3) ÷ 4 = 3.75.',
  },
  {
    q: 'What grade points does this calculator use?',
    a: 'It uses a 4.0 scale: A+ is 4.0, A is 3.75, A- is 3.5, B+ is 3.25, B is 3.0, B- is 2.75, C+ is 2.5, C is 2.25, D is 2.0 and F is 0.',
  },
  {
    q: 'What marks do I need for each grade?',
    a: `CampusMate uses these minimum marks out of 100: ${gradeScale}. Anything lower is an F. Check your course outline if your department grades differently.`,
  },
];

export const tuitionFaq: FaqItem[] = [
  {
    q: 'How is the semester fee calculated?',
    a: 'Multiply your per-credit fee by your credits, subtract your waiver, then add the lab fee and bus fee. The waiver applies to the credit fee only, not to the lab or bus fee.',
  },
  {
    q: 'How are the installments split?',
    a: 'The calculator uses three installments. The first is 40% and the second is 30% of the full fee before your waiver, and the third is whatever remains. With a large waiver, the first one or two may cover everything.',
  },
  {
    q: 'How many credits do I need to keep my waiver?',
    a: 'You need 12 credits in the semester to keep a waiver active. The result here is an estimate, so confirm the final amount with the university.',
  },
];
