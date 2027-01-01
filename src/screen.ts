import type { ClassicText } from './classic-text';
import type { Messages } from './i18n';
import type { Colors } from './theme';

/** What both modes get from App. */
export type ScreenProps = {
  home: string;
  /** Cities other than home, in display order. */
  zones: string[];
  setZones: (zones: string[]) => void;
  chooseCity: (target: 'home' | 'add') => void;
  /** null follows the clock. */
  picked: number | null;
  setPicked: (ms: number | null) => void;
  onDragging: (dragging: boolean) => void;
  h24: boolean;
  lang: string;
  t: Messages;
  c: ClassicText;
  colors: Colors;
};
