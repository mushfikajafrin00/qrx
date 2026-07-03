import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useRegisterDoctor, useListDepartments, useListSpecialties, useListLocations } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle2, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function calcSubscriptionFee(years: number): { fee: number; label: string } {
  if (years <= 5) return { fee: 0, label: "Free (1–5 years BMDC)" };
  if (years <= 10) return { fee: 500, label: "৳500 (6–10 years BMDC)" };
  return { fee: 1000, label: "৳1000 (>10 years BMDC)" };
}

export default function DoctorRegisterPage() {
  const { toast } = useToast();
  const registerMutation = useRegisterDoctor();
  const { data: departments } = useListDepartments();
  const { data: specialties } = useListSpecialties({ departmentId: undefined });
  const { data: locations } = useListLocations();
  const [success, setSuccess] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", degree: "",
    departmentId: "", specialtyId: "", locationId: "",
    chamberAddress: "", visitingTime: "", consultationFee: "",
    bmdcNumber: "", bmdcValidityYears: "", about: "", education: "",
  });

  const [filteredSpecialties, setFilteredSpecialties] = useState(specialties || []);

  useEffect(() => {
    if (form.departmentId && specialties) {
      setFilteredSpecialties(specialties.filter(s => s.departmentId === Number(form.departmentId)));
    } else {
      setFilteredSpecialties(specialties || []);
    }
  }, [form.departmentId, specialties]);

  const years = Number(form.bmdcValidityYears) || 0;
  const { fee, label } = calcSubscriptionFee(years);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreeTerms) {
      toast({ title: "Please accept the Terms & Conditions to continue.", variant: "destructive" });
      return;
    }
    try {
      await registerMutation.mutateAsync({
        data: {
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          degree: form.degree,
          departmentId: form.departmentId ? Number(form.departmentId) : undefined,
          specialtyId: form.specialtyId ? Number(form.specialtyId) : undefined,
          locationId: form.locationId ? Number(form.locationId) : undefined,
          chamberAddress: form.chamberAddress,
          visitingTime: form.visitingTime,
          consultationFee: form.consultationFee ? Number(form.consultationFee) : undefined,
          bmdcNumber: form.bmdcNumber,
          bmdcValidityYears: years,
          about: form.about,
          education: form.education,
        }
      });
      setSuccess(true);
    } catch {
      toast({ title: "Registration failed", description: "Please check your details and try again.", variant: "destructive" });
    }
  };

  if (success) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-16 max-w-lg text-center">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-3">Registration Submitted!</h1>
          <p className="text-muted-foreground mb-6">
            Your registration is pending admin approval. You will be notified once approved.
          </p>
          {fee > 0 && (
            <Card className="mb-6 border-primary/30 bg-primary/5">
              <CardContent className="p-4 text-left">
                <p className="font-semibold text-primary mb-1">Subscription Fee Due</p>
                <p className="text-2xl font-bold">৳{fee}</p>
                <p className="text-sm text-muted-foreground mt-1">Please pay after admin approval to activate your listing.</p>
              </CardContent>
            </Card>
          )}
          <Button asChild><Link href="/">Back to Home</Link></Button>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Doctor Registration</h1>
          <p className="text-muted-foreground">Register on our platform to reach patients across Bangladesh</p>
        </div>

        {/* Fee Calculator */}
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-sm mb-1">Subscription Fee Structure</p>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="text-center p-2 bg-background rounded border">
                    <div className="font-bold text-green-600">Free</div>
                    <div className="text-xs text-muted-foreground">BMDC ≤3 yrs</div>
                  </div>
                  <div className="text-center p-2 bg-background rounded border">
                    <div className="font-bold text-amber-600">৳500</div>
                    <div className="text-xs text-muted-foreground">BMDC 4–6 yrs</div>
                  </div>
                  <div className="text-center p-2 bg-background rounded border">
                    <div className="font-bold text-red-600">৳1000</div>
                    <div className="text-xs text-muted-foreground">BMDC 7+ yrs</div>
                  </div>
                </div>
                {years > 0 && (
                  <div className="mt-2 p-2 bg-background rounded border border-primary/30">
                    <span className="text-sm">Your fee: </span>
                    <Badge variant={fee === 0 ? "default" : "secondary"}>{label}</Badge>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Dr. Mohammad Ali" />
                </div>
                <div className="space-y-2">
                  <Label>Phone *</Label>
                  <Input required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="01711XXXXXX" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="doctor@example.com" />
                </div>
                <div className="space-y-2">
                  <Label>Password *</Label>
                  <Input required type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 characters" minLength={6} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader><CardTitle>Professional Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Degree(s) *</Label>
                <Input required value={form.degree} onChange={e => setForm(f => ({ ...f, degree: e.target.value }))} placeholder="MBBS, FCPS (Medicine)" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select value={form.departmentId} onValueChange={v => setForm(f => ({ ...f, departmentId: v, specialtyId: "" }))}>
                    <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>
                      {(Array.isArray(departments) ? departments : []).map(d => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Specialty</Label>
                  <Select value={form.specialtyId} onValueChange={v => setForm(f => ({ ...f, specialtyId: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select specialty" /></SelectTrigger>
                    <SelectContent>
                      {filteredSpecialties?.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Select value={form.locationId} onValueChange={v => setForm(f => ({ ...f, locationId: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
                    <SelectContent>
                      {locations?.map(l => <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Consultation Fee (৳)</Label>
                  <Input type="number" min="0" value={form.consultationFee} onChange={e => setForm(f => ({ ...f, consultationFee: e.target.value }))} placeholder="500" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Chamber Address</Label>
                <Input value={form.chamberAddress} onChange={e => setForm(f => ({ ...f, chamberAddress: e.target.value }))} placeholder="Hospital/Clinic name, area, city" />
              </div>
              <div className="space-y-2">
                <Label>Visiting Time</Label>
                <Input value={form.visitingTime} onChange={e => setForm(f => ({ ...f, visitingTime: e.target.value }))} placeholder="Sat-Thu: 6PM-9PM" />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader><CardTitle>BMDC Information</CardTitle><CardDescription>Your subscription fee is calculated based on BMDC validity</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>BMDC Registration Number *</Label>
                  <Input required value={form.bmdcNumber} onChange={e => setForm(f => ({ ...f, bmdcNumber: e.target.value }))} placeholder="BMDC-XXXXX" />
                </div>
                <div className="space-y-2">
                  <Label>BMDC Validity (Years) *</Label>
                  <Input required type="number" min="1" max="30" value={form.bmdcValidityYears} onChange={e => setForm(f => ({ ...f, bmdcValidityYears: e.target.value }))} placeholder="5" />
                </div>
              </div>
              {years > 0 && (
                <div className="p-3 bg-muted rounded-lg flex items-center justify-between">
                  <span className="text-sm font-medium">Calculated Subscription Fee:</span>
                  <Badge className="text-base px-3 py-1" variant={fee === 0 ? "default" : "secondary"}>
                    {fee === 0 ? "FREE" : `৳${fee}`}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader><CardTitle>About & Education</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>About (Bio)</Label>
                <Textarea value={form.about} onChange={e => setForm(f => ({ ...f, about: e.target.value }))} placeholder="Brief professional bio..." rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Education</Label>
                <Textarea value={form.education} onChange={e => setForm(f => ({ ...f, education: e.target.value }))} placeholder="MBBS - Dhaka Medical College; FCPS - BCPS (use semicolons to separate)" rows={2} />
              </div>
            </CardContent>
          </Card>

          <Separator className="my-6" />
          <label htmlFor="agreeTerms" className="flex items-start gap-2 mb-4 cursor-pointer">
            <Checkbox id="agreeTerms" checked={agreeTerms} onCheckedChange={v => setAgreeTerms(v === true)} className="mt-0.5" />
            <span className="text-sm text-muted-foreground">
              I agree to the <span className="font-medium text-foreground">Terms &amp; Conditions</span> and Privacy Policy of QRX. <span className="text-destructive">*</span>
            </span>
          </label>
          <Button type="submit" size="lg" className="w-full" disabled={registerMutation.isPending || !agreeTerms}>
            {registerMutation.isPending ? "Submitting..." : "Submit Registration"}
          </Button>
          <p className="text-center text-sm text-muted-foreground mt-3">
            Already registered? <Link href="/login" className="text-primary hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </PublicLayout>
  );
}
