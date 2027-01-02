import type { GlobalConfig } from "payload";
import { revalidateSiteAfterChange } from "../hooks/revalidateSite";

export const Navigation: GlobalConfig = {
  slug: "navigation",
  hooks: { afterChange: [revalidateSiteAfterChange] },
  label: "Menu (header)",
  admin: {
    group: "5 · Setup",
    description: "The menu across the top of every page.",
  },
  // Public website content: stays readable without a login (the 2FA plugin would otherwise block it).
  custom: { totp: { disableAccessWrapper: { read: true } } },
  access: { read: () => true },
  fields: [
    {
      name: "items",
      type: "array",
      labels: { singular: "Menu item", plural: "Menu items" },
      admin: { components: { RowLabel: "@/payload/admin/RowLabel#TitleRowLabel" }, description: "Drag to reorder." },
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", label: "Menu text", type: "text", required: true },
            { name: "href", label: "Link address", type: "text", required: true },
          ],
        },
        {
          name: "children",
          type: "array",
          label: "Dropdown items",
          admin: { components: { RowLabel: "@/payload/admin/RowLabel#LinkRowLabel" } },
          labels: { singular: "Sub-item", plural: "Dropdown items" },
          fields: [
            {
              type: "row",
              fields: [
                { name: "label", label: "Menu text", type: "text", required: true },
                { name: "href", label: "Link address", type: "text", required: true },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "ctaLabel",
      type: "text",
      label: "Button text",
      defaultValue: "Let's Chat",
      admin: { description: "The gradient button on the right." },
    },
    { name: "ctaHref", label: "Button link", type: "text", defaultValue: "/get-started" },
  ],
};
