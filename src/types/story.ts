export type VisualEffect =
  | 'none'
  | 'sepia-flashback'
  | 'somber-dim'
  | 'golden-hour';

export interface CharacterSlot {
  id: string;
  name: string;
  image: string;
  active: boolean;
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
