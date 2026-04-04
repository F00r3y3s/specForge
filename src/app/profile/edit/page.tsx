import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "./ProfileForm";

export const metadata = { title: "Edit Profile | PetroHub" };

export default async function ProfileEditPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });

  if (!user) redirect("/");

  return (
    <div className="container max-w-3xl py-12 mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Edit Profile</h1>
      <ProfileForm user={user} />
    </div>
  );
}
