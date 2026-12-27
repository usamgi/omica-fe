const EDGES = [
  'inset-x-0 top-0 h-30 bg-linear-to-b from-white/90 via-white/60 via-45% to-white/0',
  'inset-x-0 bottom-0 h-25 bg-linear-to-t from-white/85 via-white/50 to-white/0',
  'inset-y-0 left-0 w-7 bg-linear-to-r from-white/60 to-white/0',
  'inset-y-0 right-0 w-7 bg-linear-to-l from-white/60 to-white/0',
];

/**
 * @description 화면 네 가장자리에서 프레임 보드를 하얗게 흐리는 막
 *
 * @remarks
 * 끌고 확대해도 제자리에 남아야 하므로 움직이는 보드의 안이 아니라 옆에 둡니다. 누르기와 끌기는 아래 보드로 지나갑니다.
 * @internal
 * @name BoardEdgeFade
 */
export function BoardEdgeFade() {
  return EDGES.map((edge) => (
    <div key={edge} aria-hidden className={`pointer-events-none absolute ${edge}`} />
  ));
}
