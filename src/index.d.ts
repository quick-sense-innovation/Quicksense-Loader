export interface Look {
  season?: string; theme?: 'light' | 'dark' | 'auto';
  /** px number, any CSS length, or 'sm' | 'md' | 'lg' */
  size?: number | string;
  /** 'site' keeps the website's own background, 'none' is see-through, 'season', or any CSS colour */
  background?: string;
  /** Seasonal particles: around the logo, across the screen, or none */
  effects?: 'logo' | 'full' | 'off';
}
export interface LoaderOptions extends Look { label?: string; logo?: string; progress?: number; minDuration?: number }
export interface SeasonDefinition {
  /** Any transparent PNG/WebP/SVG. Leave out to keep the original logo. */
  logo?: string;
  /** 'MM-DD' every year, or 'YYYY-MM-DD' for one time only */
  from?: string; to?: string;
  /** Can be switched off with festivals: 'off' */
  festival?: boolean; accent?: string; accentDark?: string; bg: string; bgDark?: string;
  particle?: 'snow' | 'petal' | 'rain' | 'shower' | 'leaf' | 'ember' | 'confetti' | 'mote' | 'none'; scene?: 'sun' | 'puddle'; colors?: string[]; colorsDark?: string[];
}
export declare const QuickSenseLoader: {
  show(options?: LoaderOptions): HTMLElement | null;
  hide(): Promise<void>;
  progress(value: number): void;
  wrap<T>(work: Promise<T> | (() => T | Promise<T>), options?: LoaderOptions): Promise<T>;
  configure(options: Look & { /** 'off' keeps festival logos (New Year, Republic Day) away; seasons still change */ festivals?: 'on' | 'off'; text?: string; logo?: string; minDuration?: number; maxDuration?: number }): typeof QuickSenseLoader;
  addSeason(name: string, definition: SeasonDefinition): typeof QuickSenseLoader;
  seasonFor(date?: Date): string;
  readonly seasons: string[];
};
export default QuickSenseLoader;
