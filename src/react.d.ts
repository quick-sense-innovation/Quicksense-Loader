import type { CSSProperties, ReactElement } from 'react';
import type { Look } from './quicksense-loader';
export interface QuickSenseLoadingProps extends Look {
  /** Turn false to play the exit animation. Default true. */
  show?: boolean;
  /** Sit in the page instead of covering it. */
  inline?: boolean;
  /** Logo without the text. */
  markOnly?: boolean;
  text?: string; logo?: string; progress?: number; minDuration?: number;
  className?: string; style?: CSSProperties & Record<`--qs-${string}`, string | number>;
}
export declare function QuickSenseLoading(props: QuickSenseLoadingProps): ReactElement | null;
export default QuickSenseLoading;
