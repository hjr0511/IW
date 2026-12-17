import { Q1_SPEC } from './q1Schema';
import { Q2_SPEC, Q3_SPEC, Q4_SPEC } from './q2q3q4Schemas';
import { Q5_SPEC, Q6_SPEC, Q7_SPEC } from './q5q6q7Schemas';
import { QuestionId, QuestionSpec } from './questionTypes';

export const ALL_QUESTIONS: QuestionSpec[] = [
  Q1_SPEC,
  Q2_SPEC,
  Q3_SPEC,
  Q4_SPEC,
  Q5_SPEC,
  Q6_SPEC,
  Q7_SPEC,
];

export const QUESTION_MAP: Record<QuestionId, QuestionSpec> = {
  q1: Q1_SPEC,
  q2: Q2_SPEC,
  q3: Q3_SPEC,
  q4: Q4_SPEC,
  q5: Q5_SPEC,
  q6: Q6_SPEC,
  q7: Q7_SPEC,
};
