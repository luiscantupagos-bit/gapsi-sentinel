/**
 * ISO 9001:2015 — ensamblado ordenado de requisitos (capítulos 4–10).
 * GENERADO por script. No editar a mano.
 */
import type { RequirementDefinition } from '@/features/audit-engine';
import { CHAPTER_4_REQUIREMENTS } from './chapter-04';
import { CHAPTER_5_REQUIREMENTS } from './chapter-05';
import { CHAPTER_6_REQUIREMENTS } from './chapter-06';
import { CHAPTER_7_REQUIREMENTS } from './chapter-07';
import { CHAPTER_8_REQUIREMENTS } from './chapter-08';
import { CHAPTER_9_REQUIREMENTS } from './chapter-09';
import { CHAPTER_10_REQUIREMENTS } from './chapter-10';

export const ISO_9001_2015_REQUIREMENTS: readonly RequirementDefinition[] = [
  ...CHAPTER_4_REQUIREMENTS,
  ...CHAPTER_5_REQUIREMENTS,
  ...CHAPTER_6_REQUIREMENTS,
  ...CHAPTER_7_REQUIREMENTS,
  ...CHAPTER_8_REQUIREMENTS,
  ...CHAPTER_9_REQUIREMENTS,
  ...CHAPTER_10_REQUIREMENTS,
];
