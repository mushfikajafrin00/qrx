import { useEffect, useRef, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetAdminSettings, useUpdateAdminSettings, getGetAdminSettingsQueryKey,
  useGetAppSettings, useUpdateAppSettings, getGetAppSettingsQueryKey,
  useAdminResetPassword,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@workspace/object-storage-web";
import { storageUrl, MAX_UPLOAD_BYTES, ALLOWED_IMAGE_TYPES } from "@/lib/storage";
import { Mail, MessageSquare, Settings, QrCode, KeyRound, Megaphone, Image as ImageIcon, Loader2, Palette } from "lucide-react";

const THEME_DEFAULTS = {
  themeColorsEnabled: false,
  themePrimaryLight: "#0d9488", themePrimaryDark: "#2dd4bf",
  themeBgLight: "#ffffff", themeBgDark: "#0f172a",
  doctorCardLight: "#0d9488", doctorCardDark: "#2dd4bf",
};

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={e => onChange(e.target.value)} className="h-9 w-12 rounded border bg-background p-1" />
        <Input value={value} onChange={e => onChange(e.target.value)} className="flex-1" />
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: adminSettings } = useGetAdminSettings();
  const { data: appSettings } = useGetAppSettings();

  const updateAdminSettings = useUpdateAdminSettings({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetAdminSettingsQueryKey() }) },
  });
  const updateAppSettings = useUpdateAppSettings({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetAppSettingsQueryKey() }) },
  });
  const adminResetMut = useAdminResetPassword();

  const [resetEmail, setResetEmail] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");

  const [smtp, setSmtp] = useState({
    smtpHost: "", smtpPort: "587", smtpUser: "", smtpPassword: "",
    smtpFromEmail: "", smtpFromName: "", smtpEnabled: false,
  });
  const [sms, setSms] = useState({ smsProvider: "", smsApiKey: "", smsSenderId: "", smsEnabled: false });
  const [notice, setNotice] = useState({ text: "", enabled: false });

  const heroFileRef = useRef<HTMLInputElement | null>(null);
  const { uploadFile, isUploading } = useUpload({ getAuthToken: () => localStorage.getItem("auth_token") });
  const [hero, setHero] = useState({ imageUrl: "", overlayColor: "#0f172a", overlayOpacity: 40 });
  const [themeColors, setThemeColors] = useState(THEME_DEFAULTS);

  useEffect(() => {
    if (appSettings) {
      setNotice({ text: appSettings.noticeText ?? "", enabled: appSettings.noticeEnabled ?? false });
      setHero({
        imageUrl: appSettings.heroImageUrl ?? "",
        overlayColor: appSettings.heroOverlayColor ?? "#0f172a",
        overlayOpacity: appSettings.heroOverlayOpacity ?? 40,
      });
      setThemeColors({
        themeColorsEnabled: appSettings.themeColorsEnabled ?? false,
        themePrimaryLight: appSettings.themePrimaryLight ?? THEME_DEFAULTS.themePrimaryLight,
        themePrimaryDark: appSettings.themePrimaryDark ?? THEME_DEFAULTS.themePrimaryDark,
        themeBgLight: appSettings.themeBgLight ?? THEME_DEFAULTS.themeBgLight,
        themeBgDark: appSettings.themeBgDark ?? THEME_DEFAULTS.themeBgDark,
        doctorCardLight: appSettings.doctorCardLight ?? THEME_DEFAULTS.doctorCardLight,
        doctorCardDark: appSettings.doctorCardDark ?? THEME_DEFAULTS.doctorCardDark,
      });
    }
  }, [appSettings]);

  const handleSaveThemeColors = async () => {
    try {
      await updateAppSettings.mutateAsync({ data: { ...themeColors } });
      toast({ title: "Theme colors saved", description: themeColors.themeColorsEnabled ? "Custom colors are now live." : "Custom colors disabled — using defaults." });
    } catch { toast({ title: "Failed to save theme colors", variant: "destructive" }); }
  };

  const handleHeroImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast({ title: "Unsupported file", description: "Use JPG, PNG, or WEBP images.", variant: "destructive" });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast({ title: "File too large", description: "Maximum image size is 5MB.", variant: "destructive" });
      return;
    }
    try {
      const res = await uploadFile(file);
      if (!res) throw new Error("upload failed");
      const saved = await updateAppSettings.mutateAsync({ data: { heroImageUrl: res.objectPath } });
      setHero(h => ({ ...h, imageUrl: saved.heroImageUrl ?? "" }));
      toast({ title: "Hero image updated" });
    } catch { toast({ title: "Failed to upload image", variant: "destructive" }); }
  };

  const handleRemoveHeroImage = async () => {
    try {
      await updateAppSettings.mutateAsync({ data: { heroImageUrl: "" } });
      setHero(h => ({ ...h, imageUrl: "" }));
      toast({ title: "Hero image removed" });
    } catch { toast({ title: "Failed to remove image", variant: "destructive" }); }
  };

  const handleSaveHero = async () => {
    try {
      await updateAppSettings.mutateAsync({ data: { heroOverlayColor: hero.overlayColor, heroOverlayOpacity: hero.overlayOpacity } });
      toast({ title: "Homepage hero saved" });
    } catch { toast({ title: "Failed to save hero settings", variant: "destructive" }); }
  };

  const handleSaveNotice = async () => {
    try {
      await updateAppSettings.mutateAsync({ data: { noticeText: notice.text, noticeEnabled: notice.enabled } });
      toast({ title: "Notice saved" });
    } catch { toast({ title: "Failed to save notice", variant: "destructive" }); }
  };

  useEffect(() => {
    if (!adminSettings) return;
    setSmtp({
      smtpHost: adminSettings.smtpHost ?? "",
      smtpPort: adminSettings.smtpPort != null ? String(adminSettings.smtpPort) : "587",
      smtpUser: adminSettings.smtpUser ?? "",
      smtpPassword: "",
      smtpFromEmail: adminSettings.smtpFromEmail ?? "",
      smtpFromName: adminSettings.smtpFromName ?? "",
      smtpEnabled: adminSettings.smtpEnabled,
    });
    setSms({
      smsProvider: adminSettings.smsProvider ?? "",
      smsApiKey: "",
      smsSenderId: adminSettings.smsSenderId ?? "",
      smsEnabled: adminSettings.smsEnabled,
    });
  }, [adminSettings]);

  const qrEnabled = appSettings?.prescriptionQrEnabled ?? true;

  const handleSaveSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateAdminSettings.mutateAsync({
        data: {
          smtpHost: smtp.smtpHost || undefined,
          smtpPort: smtp.smtpPort ? Number(smtp.smtpPort) : undefined,
          smtpUser: smtp.smtpUser || undefined,
          ...(smtp.smtpPassword ? { smtpPassword: smtp.smtpPassword } : {}),
          smtpFromEmail: smtp.smtpFromEmail || undefined,
          smtpFromName: smtp.smtpFromName || undefined,
          smtpEnabled: smtp.smtpEnabled,
        },
      });
      setSmtp(s => ({ ...s, smtpPassword: "" }));
      toast({ title: "Email settings saved" });
    } catch { toast({ title: "Failed to save email settings", variant: "destructive" }); }
  };

  const handleSaveSms = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateAdminSettings.mutateAsync({
        data: {
          smsProvider: sms.smsProvider || undefined,
          ...(sms.smsApiKey ? { smsApiKey: sms.smsApiKey } : {}),
          smsSenderId: sms.smsSenderId || undefined,
          smsEnabled: sms.smsEnabled,
        },
      });
      setSms(s => ({ ...s, smsApiKey: "" }));
      toast({ title: "SMS settings saved" });
    } catch { toast({ title: "Failed to save SMS settings", variant: "destructive" }); }
  };

  const handleAdminReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetNewPassword.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    try {
      await adminResetMut.mutateAsync({ data: { email: resetEmail, newPassword: resetNewPassword } });
      toast({ title: "Password reset successfully" });
      setResetEmail("");
      setResetNewPassword("");
    } catch (err: any) {
      toast({
        title: err?.message?.includes("404") ? "No user with that email" : "Failed to reset password",
        variant: "destructive",
      });
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Settings className="h-6 w-6" />System Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">Platform configuration — email, SMS, prescription QR, and user access</p>
        </div>

        {/* Email / SMTP */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />Email (SMTP)</span>
              <Badge variant={adminSettings?.smtpConfigured ? (adminSettings.smtpEnabled ? "default" : "secondary") : "destructive"}>
                {adminSettings?.smtpConfigured ? (adminSettings.smtpEnabled ? "Active" : "Disabled") : "Not configured"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSmtp} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>SMTP Host</Label><Input value={smtp.smtpHost} onChange={e => setSmtp(s => ({ ...s, smtpHost: e.target.value }))} placeholder="smtp.gmail.com" /></div>
                <div className="space-y-1.5"><Label>SMTP Port</Label><Input type="number" value={smtp.smtpPort} onChange={e => setSmtp(s => ({ ...s, smtpPort: e.target.value }))} placeholder="587" /></div>
                <div className="space-y-1.5"><Label>Username</Label><Input value={smtp.smtpUser} onChange={e => setSmtp(s => ({ ...s, smtpUser: e.target.value }))} placeholder="noreply@yourdomain.com" /></div>
                <div className="space-y-1.5">
                  <Label>Password {adminSettings?.smtpConfigured && <span className="text-xs text-muted-foreground">(leave blank to keep)</span>}</Label>
                  <Input type="password" value={smtp.smtpPassword} onChange={e => setSmtp(s => ({ ...s, smtpPassword: e.target.value }))} placeholder="••••••••" autoComplete="new-password" />
                </div>
                <div className="space-y-1.5"><Label>From Email</Label><Input type="email" value={smtp.smtpFromEmail} onChange={e => setSmtp(s => ({ ...s, smtpFromEmail: e.target.value }))} placeholder="noreply@qrx.com.bd" /></div>
                <div className="space-y-1.5"><Label>From Name</Label><Input value={smtp.smtpFromName} onChange={e => setSmtp(s => ({ ...s, smtpFromName: e.target.value }))} placeholder="QRX" /></div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <Label htmlFor="smtpEnabled" className="flex flex-col gap-0.5">
                  <span>Enable email sending</span>
                  <span className="text-xs font-normal text-muted-foreground">When off, emails are logged only</span>
                </Label>
                <Switch id="smtpEnabled" checked={smtp.smtpEnabled} onCheckedChange={v => setSmtp(s => ({ ...s, smtpEnabled: v }))} />
              </div>
              <Button type="submit" disabled={updateAdminSettings.isPending}>Save Email Settings</Button>
            </form>
          </CardContent>
        </Card>

        {/* SMS */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2"><MessageSquare className="h-4 w-4 text-primary" />SMS</span>
              <Badge variant={adminSettings?.smsConfigured ? (adminSettings.smsEnabled ? "default" : "secondary") : "destructive"}>
                {adminSettings?.smsConfigured ? (adminSettings.smsEnabled ? "Active" : "Disabled") : "Not configured"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSms} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>Provider</Label><Input value={sms.smsProvider} onChange={e => setSms(s => ({ ...s, smsProvider: e.target.value }))} placeholder="twilio / infobip / ssl" /></div>
                <div className="space-y-1.5"><Label>Sender ID</Label><Input value={sms.smsSenderId} onChange={e => setSms(s => ({ ...s, smsSenderId: e.target.value }))} placeholder="QRX" /></div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>API Key {adminSettings?.smsConfigured && <span className="text-xs text-muted-foreground">(leave blank to keep)</span>}</Label>
                  <Input type="password" value={sms.smsApiKey} onChange={e => setSms(s => ({ ...s, smsApiKey: e.target.value }))} placeholder="••••••••" autoComplete="new-password" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <Label htmlFor="smsEnabled" className="flex flex-col gap-0.5">
                  <span>Enable SMS sending</span>
                  <span className="text-xs font-normal text-muted-foreground">When off, messages are logged only</span>
                </Label>
                <Switch id="smsEnabled" checked={sms.smsEnabled} onCheckedChange={v => setSms(s => ({ ...s, smsEnabled: v }))} />
              </div>
              <Button type="submit" disabled={updateAdminSettings.isPending}>Save SMS Settings</Button>
            </form>
          </CardContent>
        </Card>

        {/* Prescription QR Toggle */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><QrCode className="h-4 w-4 text-primary" />Prescription QR Code</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
              <div className="pr-4">
                <p className="font-medium text-sm">Show QR on printed prescriptions</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Global control. A QR only prints when both this and the doctor's own setting are on.
                </p>
              </div>
              <Switch
                checked={qrEnabled}
                disabled={updateAppSettings.isPending}
                onCheckedChange={v => updateAppSettings.mutate({ data: { prescriptionQrEnabled: v } })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Doctor Dashboard Notice */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Megaphone className="h-4 w-4 text-primary" />Doctor Dashboard Notice</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">Broadcast a message shown at the top of every doctor's dashboard.</p>
            <Textarea rows={3} value={notice.text} onChange={e => setNotice(n => ({ ...n, text: e.target.value }))} placeholder="e.g. System maintenance on Friday 10 PM–12 AM." />
            <div className="flex items-center justify-between">
              <Label htmlFor="noticeEnabled" className="flex flex-col gap-0.5">
                <span>Show notice to doctors</span>
                <span className="text-xs font-normal text-muted-foreground">When off, the notice is hidden</span>
              </Label>
              <Switch id="noticeEnabled" checked={notice.enabled} onCheckedChange={v => setNotice(n => ({ ...n, enabled: v }))} />
            </div>
            <Button onClick={handleSaveNotice} disabled={updateAppSettings.isPending}>Save Notice</Button>
          </CardContent>
        </Card>

        {/* Homepage Hero Background */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><ImageIcon className="h-4 w-4 text-primary" />Homepage Hero Background</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">Set the background image, overlay color, and contrast for the homepage top section.</p>
            {/* Live preview */}
            <div className="relative h-40 rounded-lg overflow-hidden border flex items-center justify-center">
              {storageUrl(hero.imageUrl) ? (
                <img src={storageUrl(hero.imageUrl)} alt="Hero preview" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
              )}
              <div className="absolute inset-0" style={{ backgroundColor: hero.overlayColor, opacity: hero.overlayOpacity / 100 }} />
              <div className="relative text-center px-4">
                <p className="text-xl font-bold text-white">Find the Right Doctor</p>
                <p className="text-sm text-white/85">Live preview of homepage hero</p>
              </div>
            </div>
            <input ref={heroFileRef} type="file" accept="image/*" className="hidden" onChange={handleHeroImageSelect} />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" disabled={isUploading} onClick={() => heroFileRef.current?.click()}>
                {isUploading ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <ImageIcon className="h-4 w-4 mr-1.5" />}
                {hero.imageUrl ? "Change Image" : "Upload Image"}
              </Button>
              {hero.imageUrl && (
                <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={handleRemoveHeroImage}>Remove Image</Button>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Overlay color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" value={hero.overlayColor} onChange={e => setHero(h => ({ ...h, overlayColor: e.target.value }))} className="h-9 w-12 rounded border bg-background p-1" />
                  <Input value={hero.overlayColor} onChange={e => setHero(h => ({ ...h, overlayColor: e.target.value }))} className="flex-1" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Overlay opacity / contrast — {hero.overlayOpacity}%</Label>
                <input type="range" min={0} max={100} value={hero.overlayOpacity} onChange={e => setHero(h => ({ ...h, overlayOpacity: Number(e.target.value) }))} className="w-full accent-primary" />
              </div>
            </div>
            <Button onClick={handleSaveHero} disabled={updateAppSettings.isPending}>Save Hero Settings</Button>
          </CardContent>
        </Card>

        {/* Site Theme Colors */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Palette className="h-4 w-4 text-primary" />Site Theme Colors</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">Customize the site's primary, background, and doctor-card accent colors for both light and dark mode. Applied across the whole site at runtime.</p>
            <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
              <Label htmlFor="themeColorsEnabled" className="flex flex-col gap-0.5">
                <span>Enable custom theme colors</span>
                <span className="text-xs font-normal text-muted-foreground">When off, the site uses its built-in palette</span>
              </Label>
              <Switch id="themeColorsEnabled" checked={themeColors.themeColorsEnabled} onCheckedChange={v => setThemeColors(c => ({ ...c, themeColorsEnabled: v }))} />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Light mode</p>
                <ColorField label="Primary" value={themeColors.themePrimaryLight} onChange={v => setThemeColors(c => ({ ...c, themePrimaryLight: v }))} />
                <ColorField label="Background" value={themeColors.themeBgLight} onChange={v => setThemeColors(c => ({ ...c, themeBgLight: v }))} />
                <ColorField label="Doctor card accent" value={themeColors.doctorCardLight} onChange={v => setThemeColors(c => ({ ...c, doctorCardLight: v }))} />
              </div>
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Dark mode</p>
                <ColorField label="Primary" value={themeColors.themePrimaryDark} onChange={v => setThemeColors(c => ({ ...c, themePrimaryDark: v }))} />
                <ColorField label="Background" value={themeColors.themeBgDark} onChange={v => setThemeColors(c => ({ ...c, themeBgDark: v }))} />
                <ColorField label="Doctor card accent" value={themeColors.doctorCardDark} onChange={v => setThemeColors(c => ({ ...c, doctorCardDark: v }))} />
              </div>
            </div>
            <Button onClick={handleSaveThemeColors} disabled={updateAppSettings.isPending}>Save Theme Colors</Button>
          </CardContent>
        </Card>

        {/* Admin Password Reset */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><KeyRound className="h-4 w-4 text-primary" />Reset User Password</CardTitle></CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-3">
              Reset the password for any user (doctor, assistant, or admin) by email. Use this when a user is locked out.
            </p>
            <form onSubmit={handleAdminReset} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <div className="space-y-1.5">
                <Label htmlFor="reset-email">User email</Label>
                <Input id="reset-email" type="email" placeholder="user@email.com"
                  value={resetEmail} onChange={e => setResetEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reset-pass">New password</Label>
                <Input id="reset-pass" type="text" placeholder="Min 6 characters"
                  value={resetNewPassword} onChange={e => setResetNewPassword(e.target.value)} required />
              </div>
              <Button type="submit" disabled={adminResetMut.isPending}>
                <KeyRound className="h-4 w-4 mr-1.5" /> Reset
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
