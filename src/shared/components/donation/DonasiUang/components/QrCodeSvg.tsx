import { useMemo } from "react";
import type { ReactElement } from "react";
import qrcode from "qrcode-generator";

interface QrCodeSvgProps {
  /** Teks/payload yang akan di-encode menjadi QR (URL pembayaran, string EMVCo, dll). */
  text: string;
  className?: string;
}

export function QrCodeSvg({ text, className }: QrCodeSvgProps) {
  const { modules, count } = useMemo(() => {
    const generator = qrcode(0, "M");
    generator.addData(text);
    generator.make();
    const moduleCount = generator.getModuleCount();
    const grid: boolean[][] = Array.from({ length: moduleCount }, (_, row) =>
      Array.from({ length: moduleCount }, (_, col) => generator.isDark(row, col)),
    );
    return { modules: grid, count: moduleCount };
  }, [text]);

  const quietZone = 2;
  const size = count + quietZone * 2;
  const rects: ReactElement[] = [];
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (modules[row]?.[col]) {
        rects.push(
          <rect
            key={`${row}-${col}`}
            x={col + quietZone}
            y={row + quietZone}
            width={1}
            height={1}
          />,
        );
      }
    }
  }

  return (
    <svg
      className={className}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Kode QR pembayaran"
    >
      <rect width={size} height={size} fill="white" />
      <g fill="#0b0b0b">{rects}</g>
    </svg>
  );
}