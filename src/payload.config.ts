import path from "path";
import { fileURLToPath } from "url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { payloadTotp } from "payload-totp";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Users } from "./payload/collections/Users";
import { Media } from "./payload/collections/Media";
import { Enquiries } from "./payload/collections/Enquiries";
import { Lessons } from "./payload/collections/Lessons";
import { Students } from "./payload/collections/Students";
import { StudentDocuments } from "./payload/collections/StudentDocuments";
import { CoachingSessions } from "./payload/collections/CoachingSessions";
import { AcademyModules } from "./payload/collections/AcademyModules";
import { ShortCourses } from "./payload/collections/ShortCourses";
import { CourseFiles } from "./payload/collections/CourseFiles";
import { Payments } from "./payload/collections/Payments";
import { Testimonials } from "./payload/collections/Testimonials";
import { Faqs } from "./payload/collections/Faqs";
import { Articles } from "./payload/collections/Articles";
import { Programs } from "./payload/collections/Programs";
import { CompanyLogos } from "./payload/collections/CompanyLogos";
import { PageCopy } from "./payload/collections/PageCopy";
import { HomePage } from "./payload/globals/HomePage";
import { SiteSettings } from "./payload/globals/SiteSettings";
import { Navigation } from "./payload/globals/Navigation";
import { FooterGlobal } from "./payload/globals/Footer";
import { ensureFirstUser } from "./payload/seed/firstUser";
import { runSeed } from "./payload/seed/run";
import { runCorrections } from "./payload/seed/corrections";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

/**
 * Postgres connection settings.
 *
 * Hosted providers hand you a URL with query parameters that node-postgres
 * either doesn't understand or warns loudly about:
 *
 *  - `channel_binding` isn't supported and is rejected outright.
 *  - `sslmode=require` still works, but the driver prints a deprecation
 *    warning on every start because it treats it as an alias.
 *
 * So both are stripped and TLS is configured explicitly instead. Certificates
 * are verified — the default `rejectUnauthorized: false` many guides suggest
 * would leave the connection open to interception, which is not acceptable for
 * a database holding enquiries and coaching notes.
 *
 * A local Docker Postgres has no TLS, so SSL is skipped for local hosts.
 */
function buildPool() {
  const raw = process.env.DATABASE_URI || "";
  const connectionString = raw
    .replace(/[?&]channel_binding=[^&]*/g, "")
    .replace(/[?&]sslmode=[^&]*/g, "")
    .replace(/\?&/, "?")
    .replace(/[?&]$/, "");

  const isLocal = /@(localhost|127\.0\.0\.1|host\.docker\.internal)/.test(raw);

  return isLocal
    ? { connectionString }
    : { connectionString, ssl: { rejectUnauthorized: true } };
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: " · Visgrow",
      icons: [{ rel: "icon", type: "image/png", url: "/logo/PNG/visgrow-logo-primary.png" }],
    },
    components: {
      graphics: {
        Logo: "@/payload/admin/Logo#Logo",
        Icon: "@/payload/admin/Icon#Icon",
      },
      views: {
        dashboard: {
          Component: "@/payload/admin/Dashboard#Dashboard",
        },
      },
    },
  },

  /*
   * Order matters: the sidebar groups appear in the order their first
   * collection is registered. So this list is sorted by how often Mustafa
   * needs the thing, not by how the data is modelled — enquiries and
   * customers at the top because that's the money, setup at the bottom
   * because he'll touch it twice a year.
   */
  collections: [
    // 1 · People
    Enquiries,
    Students,
    Payments,

    // 2 · Customer work
    CoachingSessions,
    StudentDocuments,
    Lessons,
    AcademyModules,
    CourseFiles,

    // 3 · Website words
    PageCopy,
    Programs,
    ShortCourses,
    Articles,
    Faqs,
    Testimonials,

    // 4 · Pictures
    Media,
    CompanyLogos,

    // 5 · Setup
    Users,
  ],

  globals: [HomePage, SiteSettings, Navigation, FooterGlobal],

  /**
   * File storage.
   *
   * On a serverless host the filesystem is read-only and rebuilt on every
   * deploy, so anything uploaded through the admin panel would silently
   * disappear the next time the site shipped. Vercel Blob keeps uploads
   * outside the deployment.
   *
   * It only switches on when the token exists, so local development keeps
   * writing to disk with no extra setup and no account required.
   */
  plugins: [
      vercelBlobStorage({
        /**
         * Always registered, switched on by the token.
         *
         * This used to be a conditional `token ? [plugin] : []`, and that
         * silently broke the whole admin panel. The import map — the file
         * that tells the admin bundle which client components exist — is
         * generated from this config by `payload generate:importmap`, which
         * runs locally where the token is NOT set. So the plugin was absent
         * when the map was generated and present at runtime on Vercel: the
         * admin asked for a component the map had never heard of, rendered
         * nothing, and served a blank white page with no error anywhere.
         *
         * Registering it unconditionally keeps the import map identical in
         * both environments. `enabled` does the actual switching, and
         * `alwaysInsertFields` keeps the database schema the same too, so
         * local and production can't drift apart again.
         */
        enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
        alwaysInsertFields: true,
        token: process.env.BLOB_READ_WRITE_TOKEN ?? "",
        // Non-negotiable here. The Payload adapter can only create *public*
        // blobs, so the only thing protecting a file is how hard its URL is
        // to guess. Without a random suffix, someone's resume would sit at a
        // predictable path anyone could type. With it, the filename carries
        // enough entropy that guessing is not a realistic attack.
        addRandomSuffix: true,
        // Every collection below sets disablePayloadAccessControl. Found by
        // testing the live admin: with random suffixes on, the file is saved
        // under a suffixed name but Payload's own file route still looked for
        // the plain name, so EVERY upload (photos, customer files, course
        // documents) came back 404. With this on, a file's address is its real
        // Vercel Blob address, which works.
        collections: {
          media: { disablePayloadAccessControl: true },
          // Customer files are stored here too, but their URL is never sent
          // to a browser — /api/portal/file/[id] checks who is asking and
          // fetches the bytes server-side. See that route for why.
          "student-documents": { disablePayloadAccessControl: true },
          // Course worksheets/guides: same rule, served only through
          // /api/portal/course-file/[id] to people who own that course.
          "course-files": { disablePayloadAccessControl: true },
        },
    }),
    // Two-step login (authenticator app). Must stay LAST in this list.
    // Everyone who logs in to /admin is made to set it up on first login.
    // Only the site owner's account can reset someone else's (lost phone).
    payloadTotp({
      collection: "users",
      forceSetup: true,
      totp: { issuer: "Visgrow Admin" },
      canAdministrate: ({ user }) =>
        String((user as { email?: string }).email).toLowerCase() === "ysameer0303@gmail.com",
    }),
  ],

  editor: lexicalEditor(),

  /**
   * Runs once when the app boots — which on a long-running server means
   * literally once, and on a serverless host means on every cold start.
   *
   * That difference matters. Creating the schema and seeding roughly seventy
   * records takes far longer than a serverless request is allowed to run, so
   * doing it here made every cold start of the admin panel time out and
   * return a 500. The public pages hid it, because their reads fall back to
   * the copy in the code.
   *
   * So setup only runs where there is time for it: locally, or when
   * explicitly asked for with RUN_SETUP=true. Point .env.local at the hosted
   * database and start the app once, and it builds and seeds everything.
   * After that the hosted app just reads and writes normally.
   */
  onInit: async (payload) => {
    const isServerless = Boolean(process.env.VERCEL);
    const forced = process.env.RUN_SETUP === "true";

    if (isServerless && !forced) {
      return;
    }

    try {
      await ensureFirstUser(payload);

      // Skips anything that already has content, so it can never overwrite
      // an edit, and nobody has to remember to run a seed step by hand.
      const { created } = await runSeed(payload);
      if (created.length) {
        payload.logger.info(`[visgrow] Seeded content: ${created.join(", ")}`);
      }

      // Fixes wording already saved in the database. Source-file changes
      // alone don't reach content that's been seeded, and the CMS takes
      // priority over the code fallbacks.
      await runCorrections(payload);
      payload.logger.info("[visgrow] Setup complete.");
    } catch (err) {
      payload.logger.error({ err }, "[visgrow] Setup failed");
    }
  },

  secret: process.env.PAYLOAD_SECRET || "",

  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },

  db: postgresAdapter({
    pool: buildPool(),

    /**
     * Schema push — on locally, off on Vercel.
     *
     * Push compares the config to the live database and creates or alters
     * tables to match. That comparison runs inside whatever request happens
     * to trigger the first connection. On a long-running local server that's
     * fine. On a serverless function it is not: adding two collections made
     * every cold start try to alter the schema mid-request, and the whole
     * site — public pages included — went blank while requests hung.
     *
     * So schema changes are applied deliberately, from a machine with time:
     * point .env.local at the hosted database and run `npm run dev` once.
     * The hosted app then only ever reads and writes rows, never DDL.
     */
    push: !process.env.VERCEL,
  }),

  sharp,

  // Uploads land in /public/media so Next can serve them directly.
  upload: {
    limits: { fileSize: 10_000_000 },
  },
});
