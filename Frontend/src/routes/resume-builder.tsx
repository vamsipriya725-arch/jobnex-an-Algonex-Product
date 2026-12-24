import { createFileRoute } from "@tanstack/react-router";
import { ResumeBuilderView } from "@/frontend/views/ResumeBuilderView";

export const Route = createFileRoute("/resume-builder")({
  head: () => ({
    meta: [
      { title: "ATS Resume Builder | JobNex" },
      {
        name: "description",
        content:
          "Build, tailor, score, and export recruiter-ready ATS resumes with live preview.",
      },
      { property: "og:title", content: "ATS Resume Builder | JobNex" },
      {
        property: "og:description",
        content:
          "Build, tailor, score, and export recruiter-ready ATS resumes with live preview.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResumeBuilderView,
});

