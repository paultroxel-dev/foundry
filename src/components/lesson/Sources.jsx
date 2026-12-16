import WorksCited from "@/components/citations/WorksCited";

// Lessons mark claims inline as [[3]]; the list below is the numbered target
// those markers point at, so the anchors keep the `src-` prefix.
export default function Sources({ ids }) {
  return <WorksCited ids={ids} anchorPrefix="src" className="mt-12" />;
}