import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { CompanyForm } from "./CompanyForm";

export const metadata = { title: "Register Company | PetroHub" };

export default async function CreateCompanyPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="container max-w-3xl py-12 mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Register a New Organization</h1>
      <CompanyForm />
    </div>
  );
}
