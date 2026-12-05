import { revalidatePath } from "next/cache";

/**
 * Refresh every public page the moment something is saved or deleted in the
 * admin. Without it, a change (a new FAQ, an edited testimonial, a deleted
 * one) can take a minute or more to show, and a deleted item can linger on the
 * home page. Never throws: a failed refresh must not block the save.
 */
export const revalidateSiteAfterChange = ({ doc }: { doc: unknown }) => {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Not running inside the website (for example the seed script).
  }
  return doc;
};

export const revalidateSiteAfterDelete = ({ doc }: { doc: unknown }) => {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Not running inside the website.
  }
  return doc;
};
