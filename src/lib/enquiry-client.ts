/**
 * Shared by every form on the site.
 *
 * Sends the enquiry and reports honestly whether it was received. Callers
 * must only show the success message when `ok` is true.
 */
export type EnquiryInput = {
  form: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  phone?: string;
  organisation?: string;
  service?: string;
  audience?: "student" | "employer" | "education";
  message?: string;
  marketingConsent?: boolean;
  /** Hidden spam-trap field. Real visitors never fill it in. */
  website?: string;
  /** When the form appeared (ms). Bots submit instantly. */
  startedAt: number;
};

export async function postEnquiry(input: EnquiryInput): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, source: window.location.pathname }),
    });
    if (res.ok) return { ok: true };
    let error = "We couldn't send your enquiry just now. Please try again, or call us on 1300 891 365.";
    try {
      const data = await res.json();
      if (data?.error) error = String(data.error);
    } catch {
      /* keep the default message */
    }
    return { ok: false, error };
  } catch {
    return {
      ok: false,
      error: "We couldn't reach the website. Check your connection and try again, or call us on 1300 891 365.",
    };
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
