"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCompanyAction, joinCompanyAction } from "@/app/actions/company";

export function CompanyForm() {
  const [loading, setLoading] = useState(false);
  const [joinMode, setJoinMode] = useState(false);
  const router = useRouter();

  const handleCreate = async (formData: FormData) => {
    setLoading(true);
    const res = await createCompanyAction(null, formData);
    if (res.error) alert(res.error);
    else {
      router.push(`/companies/${res.companyId}`);
      router.refresh();
    }
    setLoading(false);
  };

  const handleJoin = async (formData: FormData) => {
    setLoading(true);
    const res = await joinCompanyAction(null, formData);
    if (res.error) alert(res.error);
    else {
       router.push(`/companies/${res.companyId}`);
       router.refresh();
    }
    setLoading(false);
  };

  if (joinMode) {
    return (
      <div className="p-8 border border-border rounded-xl bg-card">
        <h2 className="text-2xl font-bold mb-2">Join an Existing Company</h2>
        <p className="text-muted-foreground mb-6">Enter the invite code provided by your organization's admin.</p>
        <form action={handleJoin} className="space-y-4">
          <Input name="inviteCode" placeholder="Enter Invite Code (e.g. A1B2C3)" required className="text-lg py-6 uppercase tracking-widest text-center" />
          <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? "Joining..." : "Join Organization"}</Button>
          <Button type="button" variant="ghost" onClick={() => setJoinMode(false)} className="w-full">Wait, I want to create one instead</Button>
        </form>
      </div>
    );
  }

  return (
    <div className="p-8 border border-border rounded-xl bg-card">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-xl font-bold">Organization Details</h2>
        <Button type="button" variant="outline" size="sm" onClick={() => setJoinMode(true)}>Have an invite code?</Button>
      </div>
      
      <form action={handleCreate} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="font-semibold text-sm">Company Name *</label>
            <Input name="name" required placeholder="Aramco, Chevron, etc." />
          </div>
          <div className="space-y-2">
            <label className="font-semibold text-sm">Sector / Region *</label>
            <select name="sector" required className="w-full h-10 border border-input rounded-md px-3 bg-background">
              <option value="">Select Sector</option>
              <option value="Upstream">Upstream (Exploration & Production)</option>
              <option value="Midstream">Midstream (Transportation)</option>
              <option value="Downstream">Downstream (Refining)</option>
              <option value="Service Provider">Service Provider / Tech</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="font-semibold text-sm">Description</label>
          <textarea name="description" rows={4} className="w-full border border-input rounded-md p-3 bg-background" placeholder="Describe the company's core mission and focus..."></textarea>
        </div>

        <div className="space-y-2">
          <label className="font-semibold text-sm">Corporate Website</label>
          <Input name="website" placeholder="https://" type="url" />
        </div>

        <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
          {loading ? "Registering..." : "Register Company"}
        </Button>
      </form>
    </div>
  );
}
