import { notFound } from "next/navigation";
import { InfoPage } from "@/components/InfoPage";
import { getGuide, guides } from "@/lib/guides";

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const guide = getGuide(params.slug);

  return {
    title: guide ? `${guide.title} | macro-sector-dashboard` : "Guide",
    description: guide?.description,
  };
}

export default function GuideDetailPage({ params }: { params: { slug: string } }) {
  const guide = getGuide(params.slug);

  if (!guide) {
    notFound();
  }

  return (
    <InfoPage
      eyebrow="Guide"
      title={guide.title}
      description={guide.description}
      sections={[
        ...guide.sections,
        {
          title: "Disclaimer",
          body: [
            "This content is for educational purposes only and is not investment advice.",
          ],
        },
      ]}
    />
  );
}
