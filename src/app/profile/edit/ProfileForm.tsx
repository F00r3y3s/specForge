"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { updateProfileAction } from "@/app/actions/user";

export function ProfileForm({ user }: { user: any }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const socialLinks = user.socialLinks ? JSON.parse(user.socialLinks) : {};
  const certifications = user.certifications ? JSON.parse(user.certifications).join("\n") : "";
  const workHistory = user.workHistory ? JSON.parse(user.workHistory).join("\n") : "";

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    const res = await updateProfileAction(null, formData);
    if (res.error) alert(res.error);
    else {
      router.push(`/profile/${user.id}`);
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="font-semibold text-sm">Bio</label>
        <textarea name="bio" defaultValue={user.bio || ""} className="w-full min-h-[100px] border border-input rounded-md p-3 bg-background" placeholder="Tell us about your experience in the industry..." />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="font-semibold text-sm">Certifications (One per line)</label>
          <textarea name="certifications" defaultValue={certifications} className="w-full min-h-[120px] border border-input rounded-md p-3 bg-background" placeholder="PE License\nBOSIET..." />
        </div>
        <div className="space-y-2">
          <label className="font-semibold text-sm">Work History (One per line)</label>
          <textarea name="workHistory" defaultValue={workHistory} className="w-full min-h-[120px] border border-input rounded-md p-3 bg-background" placeholder="Senior Drilling Engineer at Chevron\n..." />
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-border">
        <h3 className="font-bold">Social Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="font-semibold text-sm">LinkedIn URL</label>
            <Input name="linkedin" defaultValue={socialLinks.linkedin || ""} placeholder="https://linkedin.com/in/..." />
          </div>
          <div className="space-y-2">
            <label className="font-semibold text-sm">Twitter URL</label>
            <Input name="twitter" defaultValue={socialLinks.twitter || ""} placeholder="https://twitter.com/..." />
          </div>
          <div className="space-y-2">
            <label className="font-semibold text-sm">Website URL</label>
            <Input name="website" defaultValue={socialLinks.website || ""} placeholder="https://..." />
          </div>
        </div>
      </div>

      <div className="space-y-2 pt-4 border-t border-border mb-8">
        <h3 className="font-bold">Privacy Settings</h3>
        <label className="font-semibold text-sm text-muted-foreground mb-2 block">Who can see your profile page?</label>
        <select name="visibility" defaultValue={user.profileVisibility} className="w-full sm:w-[300px] h-10 border border-input rounded-md px-3 bg-background">
          <option value="PUBLIC">Public (Everyone)</option>
          <option value="REGISTERED_ONLY">Registered Users Only</option>
          <option value="PRIVATE">Private (Only Me)</option>
        </select>
      </div>

      <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
        {loading ? "Saving..." : "Save Profile Changes"}
      </Button>
    </form>
  );
}
