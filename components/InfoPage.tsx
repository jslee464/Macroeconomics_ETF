import { Nav } from "./Nav";

type InfoPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  sections: {
    title: string;
    body: string[];
    content?: React.ReactNode;
  }[];
};

export function InfoPage({ eyebrow, title, description, sections }: InfoPageProps) {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-4xl px-5 py-10 lg:px-8">
        <section className="border-b border-slate-800 pb-8">
          <p className="text-sm font-medium text-cyan-300">{eyebrow}</p>
          <h2 className="mt-3 text-4xl font-semibold text-slate-50">{title}</h2>
          <p className="mt-4 text-base leading-7 text-slate-300">{description}</p>
        </section>
        <div className="space-y-6 py-8">
          {sections.map((section) => (
            <section
              key={section.title}
              className="rounded-lg border border-slate-800 bg-slate-900 p-5"
            >
              <h3 className="text-xl font-semibold text-slate-50">{section.title}</h3>
              <div className="mt-3 space-y-3 text-sm leading-7 text-slate-300">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {section.content ? <div className="mt-4">{section.content}</div> : null}
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
