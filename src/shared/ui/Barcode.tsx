import { code128Bars, code128Values } from '../lib/code128';

/** A scannable Code 128 barcode of the text: dark on white whatever the theme, because scanners need it that way. */
export function Barcode({ value, className = '' }: { value: string; className?: string }) {
  const values = code128Values(value);
  if (!values) return null;
  const { bars, width } = code128Bars(values);
  return (
    <svg role="img" aria-label={'Mã vạch của ' + value} viewBox={`0 0 ${width} 56`} preserveAspectRatio="none" shapeRendering="crispEdges"
      className={'mx-auto block h-14 max-w-full rounded ' + className} style={{ width: width * 2 }} data-testid="barcode">
      <rect width={width} height="56" fill="#fff" />
      {bars.map(([x, w]) => <rect key={x} x={x} y="4" width={w} height="48" fill="#000" />)}
    </svg>
  );
}
