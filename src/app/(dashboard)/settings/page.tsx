import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { UserProfile } from "@clerk/nextjs";

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return (
    <div>
      <PageHeader title="Settings" description="Manage your account and preferences" />

      <div className="max-w-3xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Manage your Clerk profile and account settings</CardDescription>
          </CardHeader>
          <CardContent>
            <UserProfile routing="hash" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
