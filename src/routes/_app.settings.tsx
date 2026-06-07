import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Moon, Sun, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useData } from "@/context/DataContext";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — ShopDash" }] }),
  component: SettingsPage,
});

const profileSchema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Invalid email"),
});
type ProfileVals = z.infer<typeof profileSchema>;

const passwordSchema = z.object({
  current: z.string().min(6, "Min 6 characters"),
  next: z.string().min(8, "Min 8 characters"),
  confirm: z.string(),
}).refine((d) => d.next === d.confirm, { message: "Passwords don't match", path: ["confirm"] });
type PasswordVals = z.infer<typeof passwordSchema>;

function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { resetData } = useData();
  const [prefs, setPrefs] = useState({ orders: true, lowStock: true, marketing: false });

  const profile = useForm<ProfileVals>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "" },
  });
  const password = useForm<PasswordVals>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: "", next: "", confirm: "" },
  });

  return (
    <div>
      <PageHeader title="Settings" description="Manage your account, security and preferences." />

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="appearance">Theme</TabsTrigger>
          <TabsTrigger value="notifications">Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <form
            onSubmit={profile.handleSubmit((v) => { updateProfile(v); toast.success("Profile updated"); })}
            className="max-w-lg space-y-4 rounded-xl border border-border bg-card p-6"
          >
            <div className="flex items-center gap-4">
              <img src={user?.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
              <div>
                <div className="font-medium">{user?.name}</div>
                <div className="text-xs text-muted-foreground capitalize">{user?.role}</div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input {...profile.register("name")} />
              {profile.formState.errors.name && <p className="text-xs text-destructive">{profile.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" {...profile.register("email")} />
              {profile.formState.errors.email && <p className="text-xs text-destructive">{profile.formState.errors.email.message}</p>}
            </div>
            <Button type="submit">Save changes</Button>
          </form>
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <form
            onSubmit={password.handleSubmit(() => { toast.success("Password updated"); password.reset(); })}
            className="max-w-lg space-y-4 rounded-xl border border-border bg-card p-6"
          >
            <h3 className="font-display text-lg font-semibold">Change password</h3>
            <div className="space-y-1.5">
              <Label>Current password</Label>
              <Input type="password" {...password.register("current")} />
              {password.formState.errors.current && <p className="text-xs text-destructive">{password.formState.errors.current.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>New password</Label>
              <Input type="password" {...password.register("next")} />
              {password.formState.errors.next && <p className="text-xs text-destructive">{password.formState.errors.next.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Confirm new password</Label>
              <Input type="password" {...password.register("confirm")} />
              {password.formState.errors.confirm && <p className="text-xs text-destructive">{password.formState.errors.confirm.message}</p>}
            </div>
            <Button type="submit">Update password</Button>
          </form>
        </TabsContent>

        <TabsContent value="appearance" className="mt-6">
          <div className="max-w-lg space-y-4 rounded-xl border border-border bg-card p-6">
            <h3 className="font-display text-lg font-semibold">Theme</h3>
            <p className="text-sm text-muted-foreground">Choose how ShopDash looks to you.</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTheme("light")}
                className={`flex items-center gap-3 rounded-lg border-2 p-4 transition ${theme === "light" ? "border-primary bg-primary/5" : "border-border hover:bg-accent/40"}`}
              >
                <Sun className="h-5 w-5" /><span className="font-medium">Light</span>
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`flex items-center gap-3 rounded-lg border-2 p-4 transition ${theme === "dark" ? "border-primary bg-primary/5" : "border-border hover:bg-accent/40"}`}
              >
                <Moon className="h-5 w-5" /><span className="font-medium">Dark</span>
              </button>
            </div>

            <div className="mt-6 border-t border-border pt-4">
              <h4 className="font-medium">Reset demo data</h4>
              <p className="mt-1 text-sm text-muted-foreground">Restore all products, orders and customers to their initial state.</p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="mt-3"><RefreshCw className="mr-2 h-4 w-4" /> Reset data</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset all data?</AlertDialogTitle>
                    <AlertDialogDescription>This will clear changes you've made and regenerate fresh demo data.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => { resetData(); toast.success("Demo data reset"); }}>Reset</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <div className="max-w-lg space-y-4 rounded-xl border border-border bg-card p-6">
            <h3 className="font-display text-lg font-semibold">Notification preferences</h3>
            {[
              { key: "orders" as const, label: "New orders", desc: "Get notified when a new order is placed." },
              { key: "lowStock" as const, label: "Low stock alerts", desc: "Receive warnings when inventory runs low." },
              { key: "marketing" as const, label: "Marketing updates", desc: "Product news and platform updates." },
            ].map((p) => (
              <div key={p.key} className="flex items-start justify-between gap-4 border-t border-border pt-4 first:border-0 first:pt-0">
                <div>
                  <div className="font-medium">{p.label}</div>
                  <div className="text-xs text-muted-foreground">{p.desc}</div>
                </div>
                <Switch checked={prefs[p.key]} onCheckedChange={(c) => { setPrefs((s) => ({ ...s, [p.key]: c })); toast.success("Preferences saved"); }} />
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
