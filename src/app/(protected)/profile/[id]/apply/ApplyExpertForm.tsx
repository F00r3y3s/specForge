"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Check, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function ApplyExpertForm({ categories, userId }: { categories: any[]; userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState("");
  const [evidence, setEvidence] = useState("");
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedCats.length === 0) {
      toast.error("Select at least one expertise category.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/expert-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credentials, evidence, categoryIds: selectedCats }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setSuccess(true);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="text-center space-y-6 py-12">
        <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
          <Check className="h-10 w-10 text-green-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2">Application Received</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Our team will review your credentials and verification evidence. We'll notify you once a decision is made.
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push(`/profile/${userId}`)}>
          Return to Profile
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="space-y-4">
        <div>
          <Label className="text-base">Select Your Expertise Areas</Label>
          <p className="text-sm text-muted-foreground mb-3">Which categories are you applying to be verified in?</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const isSelected = selectedCats.includes(c.id);
              return (
                <Badge
                  key={c.id}
                  variant={isSelected ? "default" : "outline"}
                  className="cursor-pointer text-sm py-1 px-3"
                  onClick={() => setSelectedCats(prev => isSelected ? prev.filter(x => x !== c.id) : [...prev, c.id])}
                >
                  {c.name}
                </Badge>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="credentials" className="text-base">Professional Credentials</Label>
          <p className="text-sm text-muted-foreground">List your degrees, certifications, and current job title.</p>
          <Input 
            id="credentials" 
            placeholder="e.g. MS Petroleum Engineering, PE Certified, Sr. Reservoir Engineer at X"
            value={credentials}
            onChange={(e) => setCredentials(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="evidence" className="text-base">Verification Links</Label>
          <p className="text-sm text-muted-foreground">Provide links to your LinkedIn profile, publications, or professional registry.</p>
          <Textarea 
            id="evidence" 
            placeholder="https://linkedin.com/in/... &#10;https://scholar.google.com/..."
            rows={4}
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="pt-4 border-t border-border flex items-center justify-between">
        <p className="text-xs text-muted-foreground max-w-xs">
          By submitting this form, you attest that all provided information is accurate and yours.
        </p>
        <Button type="submit" disabled={loading} className="gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          Submit Application
        </Button>
      </div>
    </form>
  );
}
