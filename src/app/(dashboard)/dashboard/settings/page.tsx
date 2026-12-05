"use client";

import { SubscriptionPanel } from "@/components/dashboard/trends/SubscriptionPanel";
import { PageHeader } from "@/components/dashboard/trends/Bits";
import { ProfileForm } from "@/components/dashboard/user/settings/ProfileForm";
import { SecurityForm } from "@/components/dashboard/user/settings/SecurityForm";
import { useAuth } from "@/hooks/useAuth";
import { useChangePasswordMutation, useUpdateProfileMutation } from "@/hooks/useAuthMutations";

export default function SettingsPage() {
  const { user } = useAuth();
  const updateProfile = useUpdateProfileMutation();
  const changePassword = useChangePasswordMutation();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <PageHeader title="Settings" subtitle="Your profile, password and subscription." />

      <SubscriptionPanel />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        {user && (
          <ProfileForm
            key={user.id}
            defaultValues={{ fullName: user.fullName, email: user.email }}
            onSave={async ({ fullName }) => {
              const [firstName, ...rest] = fullName.trim().split(/\s+/);
              await updateProfile.mutateAsync({ firstName, lastName: rest.join(" ") });
            }}
          />
        )}
        <SecurityForm
          onChangePassword={async (values) => {
            await changePassword.mutateAsync(values);
          }}
        />
      </div>
    </div>
  );
}
