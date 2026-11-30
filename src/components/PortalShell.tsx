import PortalNav from "@/components/PortalNav";
import { getCurrentStudent } from "@/lib/lms-auth";
import { getPortalData } from "@/lib/portal";
import { getStudentCourses } from "@/lib/short-courses";

/**
 * One header for the whole signed-in area (portal, Accelerator, Academy,
 * short courses). Each page still does its own access check; this only
 * draws the navigation, and draws nothing if nobody is signed in so the
 * page's own redirect can run.
 */
export default async function PortalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const student = await getCurrentStudent();
  if (!student) return <>{children}</>;

  const data = await getPortalData(student).catch(() => null);
  const courses = await getStudentCourses(student).catch(() => []);

  return (
    <div className="flex flex-1 flex-col bg-brand-lavender">
      <PortalNav
        name={student.name}
        accelerator={data?.hasAccelerator ?? false}
        academy={data?.hasAcademy ?? false}
        courses={courses.length > 0}
      />
      <main className="flex-1">{children}</main>
    </div>
  );
}
