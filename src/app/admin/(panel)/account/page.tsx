import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { listAdmins } from "@/lib/admin-data";
import { Card, CardHeader, PageHeader, PageSkeleton, formatDate } from "@/components/admin/ui";
import { ChangePasswordForm, CreateAdminForm } from "./AccountForms";

export const metadata = { title: "Account & Admins" };

async function Account() {
  const [me, admins] = await Promise.all([requireAdmin(), listAdmins()]);

  return (
    <>
      <PageHeader title="Account & Admins" description={`Signed in as ${me.email}`} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <CardHeader title="Change password" description="Other devices are signed out after a change." />
          <div className="px-6 py-5">
            <ChangePasswordForm />
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Admin users" description={`${admins.length} account${admins.length === 1 ? "" : "s"} with panel access`} />
            <ul className="divide-y divide-slate-100">
              {admins.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-6 py-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white" aria-hidden>
                    {a.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-navy-900">
                      {a.name} {a.id === me.id && <span className="font-normal text-muted">(you)</span>}
                    </span>
                    <span className="block truncate text-xs text-muted">{a.email}</span>
                  </span>
                  <span className="shrink-0 text-right text-xs text-muted">
                    {a.last_login_at ? `Last sign-in ${formatDate(a.last_login_at)}` : "Never signed in"}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Add an admin" description="Give a team member access to this panel." />
            <div className="px-6 py-5">
              <CreateAdminForm />
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Account />
    </Suspense>
  );
}
