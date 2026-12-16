import { createFileRoute } from "@tanstack/react-router";
import { ScanText } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import ResumeGrader from "@/components/career/ResumeGrader";

export const Route = createFileRoute("/resume-grader")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Resume grader · E-Mastery Labs" },
      {
        name: "description",
        content:
          "Paste a resume and get the screen decision a hiring manager would make at intern, early-career, senior or principal level, with the lines rewritten.",
      },
    ],
  }),
  component: ResumeGraderPage,
});

function ResumeGraderPage() {
  return (
    <PageHead
      kicker="career"
      title="Resume grader"
      blurb="The seven-second screen, made explicit. Paste a resume, choose the level it is applying at, and get the decision plus the lines that lost it."
      icon={ScanText}
    >
      <ResumeGrader />
    </PageHead>
  );
}