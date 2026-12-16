import { useState } from "react";
import { Image } from "@/components/ui/image";
import CircuitMarks from "@/components/tools/CircuitMarks";
import { FULL_CIRCUIT_IMAGE } from "@/lib/circuit-annotations";

/** The schematic is capped in height so it always sits inside its column. */
const MAX_HEIGHT = 460;

export default function CircuitPhoto({ source, sourceSize, crop = FULL_CIRCUIT_IMAGE, marks, changes }) {
  const [loadedSize, setLoadedSize] = useState(null);
  const size = sourceSize || loadedSize;
  // Keep the full width so source labels and ground symbols cannot be cropped off.
  const bounds = size ? { x: 0, y: crop.y, width: 1000, height: Math.min(1000 - crop.y, crop.height + 40) } : FULL_CIRCUIT_IMAGE;
  const aspect = size ? (size.width * bounds.width) / (size.height * bounds.height) : null;
  return (
    <div
      className="relative mx-auto w-full overflow-hidden rounded-lg"
      data-circuit-image
      data-circuit-crop={JSON.stringify(bounds)}
      style={aspect ? { width: `min(100%, ${Math.round(MAX_HEIGHT * aspect)}px)`, aspectRatio: aspect } : undefined}
    >
      <Image src={source} fittingType="fit" alt={crop === FULL_CIRCUIT_IMAGE ? "Original uploaded circuit problem" : "Original schematic, with surrounding problem text cropped out"}
        className={size ? "absolute block max-w-none" : "mx-auto block h-auto max-h-[460px] w-full object-contain"}
        style={size ? { left: `${-100 * bounds.x / bounds.width}%`, top: `${-100 * bounds.y / bounds.height}%`, width: `${100000 / bounds.width}%`, height: `${100000 / bounds.height}%` } : undefined}
        onLoad={(event) => { const image = event.currentTarget; setLoadedSize({ width: image.naturalWidth, height: image.naturalHeight }); }} />
      {size && <CircuitMarks marks={marks} changes={changes} crop={bounds} sourceSize={size} />}
    </div>
  );
}