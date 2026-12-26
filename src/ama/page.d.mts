/** page.mjs 的型別，給官網這邊檢查用；檔案包不帶這份。 */
export interface Timed { start: string; end: string }

export function when(item: Timed): { month: string; day: string; md: string; short: string; weekday: string; from: string; time: string; length: number; night: boolean };
export function han(number: number): string;
export function nth(item: { number: number }): string;
export function isReplay(item: { replay: unknown }): boolean;
export function isOpen(item: Timed & { replay: unknown }, now?: number): boolean;
export function filled<T extends object>(item: T): T;
export function problems(item: object, exists?: (name: string) => boolean): string[];
export function render(item: object, options: { common: object; side: 'cab' | 'dustin'; next?: object | null; latest?: object | null; now?: number }): {
  title: string;
  description: string;
  body: string;
  card: string;
  faq: { q: string; a: string }[];
  graph: Record<string, unknown>;
};
