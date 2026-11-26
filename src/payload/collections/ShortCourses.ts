import type { CollectionConfig } from "payload";

/**
 * Short courses sold or given away from the Academy page, one at a time.
 *
 * Everything lives here so Mustafa can add, price, publish and unpublish a
 * course from the admin without a developer. Nothing about any particular
 * course is written into the code.
 *
 * Read access is admin-only on purpose, exactly like Program days. The public
 * pages show a course's title, description and price by reading it on the
 * server; the lessons (the videos) are only ever sent to a signed-in person
 * who has the course.
 */

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const ShortCourses: CollectionConfig = {
  slug: "short-courses",
  labels: { singular: "Short course", plural: "Short courses" },
  admin: {
    group: "3 · Website words",
    useAsTitle: "title",
    defaultColumns: ["title", "price", "isFree", "published"],
    description:
      "Short courses on the Academy page. Add one, set the price (or tick Free), add its lessons, then tick Published when it's ready.",
  },
  defaultSort: "order",
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data;
        // Fill the web address from the title if it was left blank.
        if (!data.slug && typeof data.title === "string") {
          data.slug = slugify(data.title);
        } else if (typeof data.slug === "string") {
          data.slug = slugify(data.slug);
        }
        // A free course has no price. Clearing it stops a stale number being
        // charged if the course is later switched back to paid.
        if (data.isFree) data.price = "";
        return data;
      },
    ],
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "title",
          label: "Course name",
          type: "text",
          required: true,
          admin: { width: "60%" },
        },
        {
          name: "slug",
          label: "Web address",
          type: "text",
          unique: true,
          index: true,
          admin: {
            width: "40%",
            description:
              "Fills itself in from the name. Appears as /academy/courses/your-course.",
          },
        },
      ],
    },
    {
      name: "tagline",
      label: "One-line summary",
      type: "text",
      admin: { description: "Shown on the course card." },
    },
    {
      name: "description",
      label: "About this course",
      type: "textarea",
      required: true,
      admin: { description: "Who it's for and what they'll be able to do afterwards." },
    },
    {
      type: "row",
      fields: [
        {
          name: "isFree",
          label: "This course is free",
          type: "checkbox",
          defaultValue: false,
          admin: { width: "30%" },
        },
        {
          name: "price",
          label: "Price (AUD)",
          type: "text",
          admin: {
            width: "35%",
            description: "For example $199. Hidden when the course is free.",
            condition: (data) => !data?.isFree,
          },
        },
        {
          name: "duration",
          label: "How long it takes",
          type: "text",
          admin: { width: "35%", description: "For example 'About 2 hours'." },
        },
      ],
    },
    {
      name: "outcomes",
      label: "What they'll get",
      type: "array",
      labels: { singular: "Point", plural: "Points" },
      fields: [{ name: "item", label: "Point", type: "text", required: true }],
    },
    {
      name: "lessons",
      label: "Lessons",
      type: "array",
      labels: { singular: "Lesson", plural: "Lessons" },
      admin: {
        description:
          "In the order people should do them. Add a video and, if you like, a task and downloads.",
      },
      fields: [
        { name: "title", label: "Lesson title", type: "text", required: true },
        { name: "summary", label: "What it covers", type: "textarea" },
        {
          type: "row",
          fields: [
            {
              name: "youtubeId",
              label: "YouTube video ID",
              type: "text",
              admin: {
                width: "70%",
                description:
                  "The part after v= in an unlisted YouTube link. Leave blank until the video is ready.",
              },
            },
            {
              name: "durationMinutes",
              label: "Length (minutes)",
              type: "number",
              min: 1,
              admin: { width: "30%" },
            },
          ],
        },
        { name: "task", label: "Task", type: "textarea" },
        {
          name: "resources",
          label: "Downloads & links",
          type: "array",
          labels: { singular: "Link", plural: "Links" },
          fields: [
            { name: "title", label: "What it is", type: "text", required: true },
            { name: "url", label: "Link address", type: "text", required: true },
          ],
        },
      ],
    },
    {
      name: "published",
      label: "Published",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Only published courses appear on the Academy page. Untick to take one down without deleting it.",
      },
    },
    {
      name: "order",
      label: "Order on the page",
      type: "number",
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower numbers appear first." },
    },
  ],
  timestamps: true,
};
