import Link from "next/link";

/** Explains the asterisk after "work for free". Matches section 5 of the terms of use. */
export default function GuaranteeNote() {
  return (
    <p className="bm-note">
      *Only applies where it&apos;s set out in your signed agreement. See our <Link href="/terms-of-use">terms of use</Link>.
    </p>
  );
}
