export type VisualEffect =
  | 'none'
  | 'sepia-flashback'
  | 'somber-dim'
  | 'golden-hour';

export type CharacterAction =
  | 'wag'
  | 'hop'
  | 'droop'
  | 'perk-up'
  | 'nod'
  | 'walk'
  | 'limp';

export type CharacterReaction = 'surprised' | 'sad' | 'question' | 'idea';

export type AmbientEffect =
  | 'none'
  | 'sunbeams'
  | 'sepia-grain'
  | 'dust-motes'
  | 'golden-petals';

export interface CharacterSlot {
  id: string;
  name: string;
  image: string;
  active: boolean;
  action?: CharacterAction;
  /** Expressive reaction marker (e.g., 'surprised' displays a stylized '!' emblem) */
  reaction?: CharacterReaction;
  /** Optional custom ground placement (e.g., 'resting-low' nestled near tree roots) */
  placement?: 'default' | 'resting-low';
  /** Optional 2-frame quadruped stride cycle images for 'walk' or 'limp' actions */
  walkFrames?: [string, string];
}

export interface StatCallout {
  value: string;
  label: string;
}

export interface SceneBeat {
  id: string;
  /** Omit for narration */
  speaker?: string;
  text: string;
  /** Path relative to `images/backgrounds/...` */
  background: string;
  leftCharacter?: CharacterSlot;
  rightCharacter?: CharacterSlot;
  visualEffect?: VisualEffect;
  /** Expressive animation for the active character on this beat */
  action?: CharacterAction;
  /** Optional reaction marker for the active character */
  reaction?: CharacterReaction;
  /** Subtle ambient stage atmosphere overlay */
  ambientEffect?: AmbientEffect;
  /** Triggers a "Did You Know?" badge */
  factId?: string;
  /** Triggers the 1915 newspaper modal in Ch 2 */
  artifactId?: 'act-2461';
  /** Animated data badge for Ch 3–5 */
  statCallout?: StatCallout;
  /** Triggers the interactive 6-expert room in Ch 8 */
  isCouncilHub?: boolean;
}

export interface FactCard {
  id: string;
  chapter: number;
  title: string;
  stat: string;
  body: string;
  source: string;
}

export interface ExpertProfile {
  id: string;
  name: string;
  animal: string;
  discipline: string;
  image: string;
  speech: string;
  keyTakeaway: string;
}

export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  beats: SceneBeat[];
}
