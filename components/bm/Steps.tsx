import homepageData from "@/content/homepage/homepage.json";
import Heading from "./Heading";

/** How we work, in three steps. Its text is edited on the homepage in TinaCMS. */
export default function Steps() {
  const { howWeWork } = homepageData;
  return (
    <section className="bm-steps" id="work" data-screen-label="How we work">
      <Heading text={howWeWork.headline} />
      <ol>
        {howWeWork.steps.map((s, i) => (
          <li key={s.label}><b aria-hidden="true">{i + 1}</b><h3>{s.label}</h3><p>{s.body}</p></li>
        ))}
      </ol>
    </section>
  );
}
