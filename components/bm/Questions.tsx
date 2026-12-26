import Heading from "./Heading";

type Props = { heading: string; items: { q: string; a: string }[]; id?: string };

export default function Questions({ heading, items, id }: Props) {
  return (
    <section id={id} data-screen-label="FAQ">
      <div className="bm-faq">
        <Heading text={heading} />
        <div>
          {items.map((f, i) => (
            <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}
