/**
 * Peel 3-Axis Taxonomy Specification & Utilities
 * Single source of truth across Mobile, API, ML pipelines, and Moderation tooling.
 * Derived from docs/04-information-architecture.md
 */

export const SUBJECT_CONFIDENCE_THRESHOLD = 0.55;
export const VIBE_CONFIDENCE_THRESHOLD = 0.45;

export const SUBJECT_HIERARCHY = {
  person: [
    'face-closeup',
    'half-body',
    'full-body',
    'group',
    'hand-gesture',
    'body-part-other',
  ] as const,
  animal: [
    'dog',
    'cat',
    'bird',
    'farm',
    'wild',
    'aquatic',
    'insect',
    'animal-other',
  ] as const,
  object: [
    'food-drink',
    'vehicle',
    'plant',
    'clothing-accessory',
    'electronics',
    'household',
    'toy-figure',
    'sports-equipment',
    'document-signage',
    'object-other',
  ] as const,
  text: [
    'text-sign',
    'text-screenshot',
    'text-handwriting',
    'text-other',
  ] as const,
  scene: [
    'landscape',
    'indoor',
    'urban',
    'scene-other',
  ] as const,
  other: [
    'abstract',
    'artistic',
    'unclassified',
  ] as const,
  unsorted: [
    'unsorted',
  ] as const,
} as const;

export type SubjectClass = keyof typeof SUBJECT_HIERARCHY;

export type PersonSubtype = (typeof SUBJECT_HIERARCHY.person)[number];
export type AnimalSubtype = (typeof SUBJECT_HIERARCHY.animal)[number];
export type ObjectSubtype = (typeof SUBJECT_HIERARCHY.object)[number];
export type TextSubtype = (typeof SUBJECT_HIERARCHY.text)[number];
export type SceneSubtype = (typeof SUBJECT_HIERARCHY.scene)[number];
export type OtherSubtype = (typeof SUBJECT_HIERARCHY.other)[number];
export type UnsortedSubtype = (typeof SUBJECT_HIERARCHY.unsorted)[number];

export type SubjectSubtype =
  | PersonSubtype
  | AnimalSubtype
  | ObjectSubtype
  | TextSubtype
  | SceneSubtype
  | OtherSubtype
  | UnsortedSubtype;

export const VIBES = [
  'happy',
  'laughing',
  'sad',
  'angry',
  'shocked',
  'confused',
  'smug',
  'cute',
  'cool',
  'chaotic',
  'neutral',
] as const;

export type Vibe = (typeof VIBES)[number];

export const INTENTS = [
  'reaction',
  'greeting',
  'agreement',
  'refusal',
  'celebration',
  'teasing',
  'love-affection',
  'announcement',
  'decoration',
] as const;

export type Intent = (typeof INTENTS)[number];

export interface ClassificationResult {
  subjectClass: SubjectClass;
  subjectSubtype: SubjectSubtype;
  subjectConfidence: number;
  vibe: Vibe | null;
  vibeConfidence: number | null;
  intent: Intent | null;
  modelVersion: string;
  userCorrected: boolean;
}

/**
 * Validates a subject class string.
 */
export function isValidSubjectClass(value: string): value is SubjectClass {
  return value in SUBJECT_HIERARCHY;
}

/**
 * Validates whether a subtype belongs to a parent subject class.
 */
export function isValidSubtype(parentClass: SubjectClass, subtype: string): boolean {
  const subtypes = SUBJECT_HIERARCHY[parentClass] as readonly string[];
  return subtypes.includes(subtype);
}

/**
 * Validates a vibe string.
 */
export function isValidVibe(value: string): value is Vibe {
  return (VIBES as readonly string[]).includes(value);
}

/**
 * Validates an intent string.
 */
export function isValidIntent(value: string): value is Intent {
  return (INTENTS as readonly string[]).includes(value);
}

/**
 * Applies confidence threshold rule: if confidence is below 0.55,
 * file under 'unsorted' rather than making a wrong guess.
 */
export function resolveSubjectClassification(
  predictedClass: SubjectClass,
  predictedSubtype: SubjectSubtype,
  confidence: number,
): { subjectClass: SubjectClass; subjectSubtype: SubjectSubtype } {
  if (confidence < SUBJECT_CONFIDENCE_THRESHOLD) {
    return {
      subjectClass: 'unsorted',
      subjectSubtype: 'unsorted',
    };
  }
  return {
    subjectClass: predictedClass,
    subjectSubtype: predictedSubtype,
  };
}
