import type { CollectionConfig } from "payload";

/**
 * Documents that go with a lesson or module: worksheets, templates, guides.
 *
 * Upload here, then pick the file on the lesson/module under
 * "Downloads & links". Only people who own that course can download it —
 * files are never publicly readable, they're served by
 * /api/portal/course-file/[id] after checking who is asking.
 */
export const CourseFiles: CollectionConfig = {
  slug: "course-files",
  labels: { singular: "Course document", plural: "Course documents" },
  admin: {
    hidden: true,
    group: "2 · Customer work",
    useAsTitle: "title",
    defaultColumns: ["title", "filename", "createdAt"],
    description:
      "Worksheets, templates and guides for your courses. Upload here, then attach to a lesson or module under Downloads & links.",
  },
  defaultSort: "-createdAt",
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  upload: {
    // Not inside public/: Next serves everything there with no access check.
    staticDir: "private-uploads/course-files",
    mimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain",
      "text/csv",
      "application/zip",
      "image/*",
    ],
  },
  fields: [
    {
      name: "title",
      label: "Name",
      type: "text",
      admin: { description: "So you can find it again, e.g. 'Resume checklist (Module 1)'." },
    },
  ],
};
