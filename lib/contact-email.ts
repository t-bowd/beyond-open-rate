/**
 * The contact address, kept in pieces so it never appears whole in the page
 * source, the scripts or this repo, where spam bots collect addresses.
 * In pages, use <EmailLink />. Don't write the address out anywhere else.
 */
const parts = ["ua.moc", "gnitekramdnoyeb", "olleh"];

export function contactEmail(): string {
  const [ending, domain, inbox] = parts.map((p) => p.split("").reverse().join(""));
  return `${inbox}${String.fromCharCode(64)}${domain}.${ending}`;
}
