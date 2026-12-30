"use client";

import { useEffect, useState } from "react";
import { contactEmail } from "@/lib/contact-email";

/**
 * The contact address as a normal mail link. The HTML the server sends holds
 * only the fallback text; the browser fills in the address once the page loads.
 */
export default function EmailLink({ fallback = "Email us" }: { fallback?: string }) {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => setEmail(contactEmail()), []);

  if (!email) return <span>{fallback}</span>;
  return <a href={`mailto:${email}`}>{email}</a>;
}
