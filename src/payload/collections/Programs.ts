import type { CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";

export const Programs: CollectionConfig = {
  slug: "programs",
  labels: { singular: "Program", plural: "Programs & prices" },
  admin: {
    group: "3 · Website words",
    useAsTitle: "title",
    defaultColumns: ["title", "price", "audience", "featured"],
    description:
      "The things people can buy. Pricing shown on the site comes from here — change it once and it updates everywhere.",
  },
  // Public website content: stays readable without a login (the 2FA plugin would otherwise block it).
  custom: { totp: { disableAccessWrapper: { read: true } } },
  access: { read: () => true },
  hooks: {
    // A new program only needs a name; its web ID fills itself in.
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && typeof data.title === "string") {
          data.slug = data.title
            .toLowerCase()
            .replace(/&/g, " and ")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 80);
        }
        return data;
      },
    ],
    // Prices, badges and the Accelerator switch show on many pages. Refresh
    // them all the moment Mustafa saves, instead of waiting for a cache.
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath("/", "layout");
        } catch {
          // Not running inside the website.
        }
        return doc;
      },
    ],
  },
  fields: [
    {
      type: "row",
      fields: [
        { name: "title", label: "Program name", type: "text", required: true, admin: { width: "60%" } },
        {
          name: "slug",
          type: "text",
          label: "Short ID (do not change)",
          required: true,
          unique: true,
          admin: {
            width: "40%",
            description: "Fills itself in from the name for a new program. Don't change it later.",
          },
        },
      ],
    },
    {
      name: "tagline",
      type: "text",
      label: "One-line tagline",
      admin: { description: "One line on the pricing card." },
    },
    {
      name: "bestFor",
      type: "text",
      label: "Who this is right for",
      admin: {
        description:
          "Who this is genuinely right for. Being honest here reduces refunds and bad reviews.",
      },
    },
    {
      type: "row",
      fields: [
        {
          name: "price",
          type: "text",
          label: "Price",
          admin: {
            width: "33%",
            description: "Shown as-is, e.g. '$349' or 'From $1,200'.",
          },
        },
        {
          name: "priceNote",
          type: "text",
          label: "Under the price",
          admin: {
            width: "33%",
            description: "Small print under the price, e.g. 'per person, inc GST'.",
          },
        },
        {
          name: "duration",
          type: "text",
          label: "How long it takes",
          admin: { width: "34%", description: "E.g. '90 minutes' or '14 days'." },
        },
      ],
    },
    {
      name: "terms",
      type: "textarea",
      label: "Terms and conditions",
      admin: {
        description:
          "Asterisked terms and conditions shown under the price. Required by the client.",
      },
    },
    {
      name: "includes",
      type: "array",
      label: "What's included",
      admin: { components: { RowLabel: "@/payload/admin/RowLabel#TextRowLabel" }, description: "Bullet list on the pricing card." },
      fields: [{ name: "item", label: "Item", type: "text", required: true }],
    },
    {
      name: "outcomes",
      type: "array",
      label: "What changes for them",
      labels: { singular: "Outcome", plural: "What changes for them" },
      admin: { components: { RowLabel: "@/payload/admin/RowLabel#TextRowLabel" },
        description:
          "Describe the change, not the deliverable. 'You stop guessing what recruiters want' beats 'a 10-page report'.",
      },
      fields: [{ name: "item", label: "Item", type: "text", required: true }],
    },
    {
      type: "row",
      fields: [
        {
          name: "audience",
          type: "select",
          label: "Who this is for",
          required: true,
          defaultValue: "student",
          admin: { width: "50%" },
          options: [
            { label: "Student / Graduate", value: "student" },
            { label: "Employer", value: "employer" },
            { label: "Education Partner", value: "education" },
          ],
        },
        {
          name: "pageUrl",
          type: "text",
          label: "Page address",
          admin: {
            width: "50%",
            description: "The full page for this program, e.g. /students-graduates/career-coaching",
          },
        },
      ],
    },
    {
      name: "ctaLabel",
      type: "text",
      label: "Button text",
      defaultValue: "Let's talk about it",
      admin: {
        description:
          "Button text. Keep it casual — the client dislikes 'Enquire Now'.",
      },
    },
    {
      name: "featured",
      type: "checkbox",
      label: "Highlight this one",
      admin: {
        position: "sidebar",
        description:
          "Puts a badge on this program on the home page, the comparison table and its own page. Tick it on the one you want to spotlight.",
      },
    },
    {
      name: "sellNow",
      type: "checkbox",
      label: "Take payments now",
      defaultValue: false,
      admin: {
        position: "sidebar",
        condition: (data) => data?.slug === "14-day-accelerator",
        description:
          "Normally the Accelerator opens for payment by itself once all 14 days have videos. Tick this to take payments before then. Buyers get access straight away and each day unlocks as you add it.",
      },
    },
    {
      name: "showOnCatalogue",
      type: "checkbox",
      label: "Show on the Short Courses page",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Tick to list a NEW program on the Short Courses page. It gets a pay button if it has a price, or a 'Talk to us' button if it doesn't.",
      },
    },
    {
      name: "badgeLabel",
      type: "text",
      label: "Badge text",
      admin: {
        position: "sidebar",
        condition: (data) => Boolean(data?.featured),
        description: 'Shown on the badge, e.g. "Most popular" or "Signature Program". Leave empty for "Signature Program".',
      },
    },
    {
      name: "order",
      type: "number",
      label: "Order on the page",
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower numbers appear first." },
    },
  ],
};
