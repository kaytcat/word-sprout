export {};

declare global {
  interface SVGSVGElement {
    svgatorPlayer?: {
      ready(cb: (player: SvgatorPlayer) => void): void;
    };
  }

  interface SvgatorPlayer {
    destruct(): void;
    hasEnded: boolean;
    play(): void;
    currentTime: number;
    pause(): void;
    stop(): void;
    restart(): void;
    seek(ms: number): void;
    reverse(): void;
    setSpeed(speed: number): void;
    on(event: string, cb: () => void): void;
    off(event: string, cb: () => void): void;
  }
}
