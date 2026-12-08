/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  Layout that wraps every page under /admin.
 *  It receives the admin pages as children.
 *  It only renders them for logged in administrators.
 *  Regular users are redirected to the dashboard and visitors to the login page.
 */
import RequireAuth from "@/components/RequireAuth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth adminOnly>{children}</RequireAuth>;
}
