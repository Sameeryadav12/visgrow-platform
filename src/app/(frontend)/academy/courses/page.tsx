import { redirect } from "next/navigation";

/** The catalogue now lives at /catalogue and covers everything on offer. */
export default async function OldCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const { payment } = await searchParams;
  redirect(payment ? `/catalogue?payment=${encodeURIComponent(payment)}#skills` : "/catalogue#skills");
}
