import type { CollectionConfig } from "payload";
import { revalidateSiteAfterChange, revalidateSiteAfterDelete } from "../hooks/revalidateSite";
import { PROMO_OPTIONS } from "../../lib/article-promos";

/**
 * The articles on the Resources page.
 *
 * Until now these lived in a code file, so adding or changing one meant a
 * developer. Now Mustafa writes them here: a cover picture, the text in simple
 * blocks (heading, paragraph, list, picture), and a dropdown for what the box
 * at the bottom promotes.
 */

const slugify = (v: string) =>
  v
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const Articles: CollectionConfig = {
  slug: "articles",
  hooks: {
    afterChange: [revalidateSiteAfterChange],
    afterDelete: [revalidateSiteAfterDelete],
    beforeValidate: [
      ({ data }) => {
        // The web address writes itself from the title, so nobody has to type it.
        if (data && !data.slug && data.title) data.slug = slugify(String(data.title));
        else if (data?.slug) data.slug = slugify(String(data.slug));
        return data;
      },
    ],
  },
  labels: { singular: "Article", plural: "Articles (Resources page)" },
  admin: {
    group: "3 · Website words",
    useAsTitle: "title",
    defaultColumns: ["title", "audience", "topic", "publishedOn", "published"],
    description:
      "The articles on the Resources page. Click 'Create new' to write one. Untick 'Show on the website' to hide one without deleting it.",
  },
  defaultSort: "-publishedOn",
  // Public website content: stays readable without a login (the 2FA plugin would otherwise block it).
  custom: { totp: { disableAccessWrapper: { read: true } } },
  access: { read: () => true },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Article",
          fields: [
            { name: "title", label: "Title", type: "text", required: true },
            {
              name: "standfirst",
              label: "Opening line",
              type: "textarea",
              admin: { description: "One or two sentences under the title, at the top of the article." },
            },
            {
              name: "blurb",
              label: "Short summary for the card",
              type: "textarea",
              required: true,
              admin: { description: "Shown on the Resources page card. About one sentence." },
            },
            {
              name: "body",
              label: "Article text",
              type: "blocks",
              labels: { singular: "Section", plural: "Sections" },
              admin: {
                description:
                  "Build the article from sections. Add a heading, a paragraph, a bullet list or a picture, in any order.",
              },
              blocks: [
                {
                  slug: "heading",
                  labels: { singular: "Heading", plural: "Headings" },
                  fields: [{ name: "text", label: "Heading", type: "text", required: true }],
                },
                {
                  slug: "paragraph",
                  labels: { singular: "Paragraph", plural: "Paragraphs" },
                  fields: [{ name: "text", label: "Paragraph", type: "textarea", required: true }],
                },
                {
                  slug: "list",
                  labels: { singular: "Bullet list", plural: "Bullet lists" },
                  fields: [
                    {
                      name: "items",
                      label: "Bullet points",
                      type: "array",
                      minRows: 1,
                      labels: { singular: "Point", plural: "Points" },
                      fields: [{ name: "text", label: "Point", type: "textarea", required: true }],
                    },
                  ],
                },
                {
                  slug: "picture",
                  labels: { singular: "Picture", plural: "Pictures" },
                  fields: [
                    { name: "image", label: "Picture", type: "upload", relationTo: "media", required: true },
                    {
                      name: "caption",
                      label: "Caption (optional)",
                      type: "text",
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Picture & details",
          fields: [
            {
              name: "coverImage",
              label: "Cover picture",
              type: "upload",
              relationTo: "media",
              admin: {
                description:
                  "Shown on the card and at the top of the article. Leave empty to use the coloured cover. Wide pictures work best.",
              },
            },
            {
              type: "row",
              fields: [
                {
                  name: "audience",
                  label: "Who it's for",
                  type: "select",
                  required: true,
                  defaultValue: "students",
                  admin: { width: "50%", description: "Decides which filter on the Resources page it appears under." },
                  options: [
                    { label: "Students & Graduates", value: "students" },
                    { label: "Employers", value: "employers" },
                    { label: "Education Partners", value: "education-partners" },
                  ],
                },
                {
                  name: "topic",
                  label: "Topic",
                  type: "select",
                  required: true,
                  defaultValue: "Job search",
                  admin: { width: "50%", description: "The small label on the card." },
                  options: [
                    "Job search",
                    "Resumes",
                    "Interviews",
                    "Networking",
                    "Internships",
                    "Study & habits",
                    "For employers",
                    "For institutions",
                  ].map((v) => ({ label: v, value: v })),
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "publishedOn",
                  label: "Date shown",
                  type: "date",
                  required: true,
                  defaultValue: () => new Date().toISOString(),
                  admin: { width: "50%", date: { pickerAppearance: "dayOnly" } },
                },
                {
                  name: "readTime",
                  label: "Reading time",
                  type: "text",
                  defaultValue: "5 min",
                  admin: { width: "50%", description: "For example: 5 min" },
                },
              ],
            },
            {
              name: "slug",
              label: "Web address ending",
              type: "text",
              required: true,
              unique: true,
              index: true,
              admin: {
                description:
                  "Fills in by itself from the title. Leave it. Changing it later would break any links people have saved.",
              },
            },
            {
              name: "published",
              label: "Show on the website",
              type: "checkbox",
              defaultValue: true,
              admin: { position: "sidebar" },
            },
          ],
        },
        {
          label: "Box at the bottom",
          description: "What the article recommends once the reader has finished it.",
          fields: [
            {
              name: "promo",
              label: "What should the box at the bottom promote?",
              type: "select",
              defaultValue: "auto",
              options: PROMO_OPTIONS,
              admin: {
                description:
                  "Pick from the list. 'Automatic' chooses the right one for who the article is for, so an employer article promotes employer services.",
              },
            },
            {
              name: "promoHeading",
              label: "Change the heading (optional)",
              type: "text",
              admin: { description: "Leave empty to use the standard heading for what you picked." },
            },
            {
              name: "promoText",
              label: "Change the paragraph (optional)",
              type: "textarea",
              admin: { description: "Leave empty to use the standard wording." },
            },
          ],
        },
      ],
    },
  ],
};
