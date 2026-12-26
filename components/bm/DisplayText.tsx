import { Fragment } from "react";
import { Asterisk } from "./Icons";

/**
 * Renders headline text from the CMS: line breaks become <br />, and each
 * "*" becomes the lime asterisk.
 */
export default function DisplayText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split("*").map((part, j) => (
            <Fragment key={j}>
              {j > 0 && <Asterisk />}
              {part}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </>
  );
}

/** Plain version for aria-label, or undefined when the text needs none. */
export function spokenText(text: string): string | undefined {
  return text.includes("*") ? text.replace(/\n/g, " ") : undefined;
}
