import type { CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";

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
    hidden: true,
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
    // The moment Mustafa saves (for example adds a video, which switches a
    // course from "Coming soon" to "Buy"), refresh the pages that show it,
    // instead of waiting for the cache to expire.
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath("/catalogue");
          revalidatePath("/academy");
          if (doc?.slug) revalidatePath(`/academy/courses/${doc.slug}`);
        } catch {
          // Not running inside the website (for example a backup script).
        }
        return doc;
      },
    ],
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
      type: "collapsible",
      label: "Sales page (pain → why it matters → benefits → what happens if you ignore it → results → how it works)",
      admin: { initCollapsed: true },
      fields: [
        {
          name: "painPoint",
          label: "1 · The pain",
          type: "textarea",
          admin: { description: "What your customer is struggling with right now, in their own words." },
        },
        {
          name: "whyItMatters",
          label: "2 · Why it matters",
          type: "textarea",
          admin: { description: "Why this skill decides whether they get hired, promoted or respected." },
        },
        {
          name: "benefits",
          label: "3 · Benefits of taking this course",
          type: "array",
          labels: { singular: "Benefit", plural: "Benefits" },
          fields: [{ name: "item", label: "Benefit", type: "text", required: true }],
        },
        {
          name: "consequences",
          label: "4 · What happens if they ignore this skill",
          type: "array",
          labels: { singular: "Consequence", plural: "Consequences" },
          fields: [{ name: "item", label: "Consequence", type: "text", required: true }],
        },
        {
          name: "results",
          label: "5 · Results or an example",
          type: "textarea",
          admin: { description: "What changes for someone who does the work. A short example is ideal." },
        },
        {
          name: "howItWorks",
          label: "6 · How it works",
          type: "array",
          labels: { singular: "Step", plural: "Steps" },
          admin: { description: "Leave empty to use the standard three steps." },
          fields: [
            { name: "title", label: "Step", type: "text", required: true },
            { name: "text", label: "What happens", type: "text" },
          ],
        },
      ],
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
          labels: { singular: "Resource", plural: "Resources" },
          admin: {
            description:
              "Documents and links for this module. Students see them on the lesson page. Upload a file or paste a link.",
          },
          fields: [
            { name: "title", label: "What it is", type: "text", required: true },
            {
              name: "url",
              label: "Link address",
              type: "text",
              admin: { description: "Or upload a file below instead." },
            },
            { name: "file", label: "Or upload a document", type: "upload", relationTo: "course-files" },
          ],
        },
        {
          name: "quiz",
          label: "Quiz",
          type: "array",
          labels: { singular: "Question", plural: "Questions" },
          admin: {
            description:
              "Optional. If you add questions, the student must pass (70%) before they can finish this lesson.",
          },
          fields: [
            { name: "question", label: "Question", type: "text", required: true },
            {
              name: "options",
              label: "Answers",
              type: "array",
              minRows: 2,
              maxRows: 6,
              labels: { singular: "Answer", plural: "Answers" },
              fields: [
                { name: "text", label: "Answer", type: "text", required: true },
                { name: "correct", label: "This is the right answer", type: "checkbox", defaultValue: false },
              ],
            },
            {
              name: "explanation",
              label: "Why (shown after they answer)",
              type: "text",
            },
          ],
        },
      ],
    },
    {
      name: "certificate",
      label: "Give a certificate when they finish",
      type: "checkbox",
      defaultValue: true,
    },
    {
      name: "sellBeforeReady",
      label: "Allow sales before a video is added",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "Normally a course shows 'Coming soon' until at least one lesson has a video. Tick this to sell it anyway.",
      },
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
