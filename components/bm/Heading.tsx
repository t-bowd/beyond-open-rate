import DisplayText, { spokenText } from "./DisplayText";

export default function Heading({ text }: { text: string }) {
  return <h2 aria-label={spokenText(text)}><DisplayText text={text} /></h2>;
}
