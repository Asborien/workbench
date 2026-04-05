"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export default function CrudAccountSettings() {
  return (
    <section className="mx-auto w-full max-w-2xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="border-b px-6 py-5">
          <h2 className="text-sm font-medium">Settings</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="px-6 py-5">
          <Tabs className="space-y-5" defaultValue="profile">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted/50 text-sm font-medium">
                    JD
                  </div>
                  <div>
                    <Button size="sm" variant="outline">
                      Upload Photo
                    </Button>
                    <p className="mt-1 text-xs text-muted-foreground">JPG, GIF or PNG. Max 800K</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">First Name</span>
                    <Input placeholder="John" type="text" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Last Name</span>
                    <Input placeholder="Doe" type="text" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Email</span>
                  <Input placeholder="john.doe@example.com" type="email" />
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Language</span>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Bio</span>
                  <Textarea placeholder="Tell us about yourself" rows={3} />
                </div>

                <Button className="w-full">Save Changes</Button>
              </div>
            </TabsContent>

            <TabsContent value="notifications">
              <div className="space-y-1">
                {[
                  {
                    title: "Email Notifications",
                    description: "Receive email updates about your account",
                  },
                  {
                    title: "Marketing Emails",
                    description: "Receive emails about new features and offers",
                  },
                  {
                    title: "Push Notifications",
                    description: "Receive push notifications on this device",
                  },
                ].map((item) => (
                  <div
                    className="flex items-center justify-between rounded-md px-1 py-3"
                    key={item.title}
                  >
                    <div>
                      <span className="text-sm font-medium">{item.title}</span>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <Switch />
                  </div>
                ))}
                <div className="pt-4">
                  <Button className="w-full">Save Changes</Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="security">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Current Password
                  </span>
                  <Input placeholder="Enter current password" type="password" />
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">New Password</span>
                  <Input placeholder="Enter new password" type="password" />
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Confirm Password
                  </span>
                  <Input placeholder="Confirm new password" type="password" />
                </div>

                <div className="flex items-center justify-between rounded-md px-1 py-3">
                  <div>
                    <span className="text-sm font-medium">Two-Factor Authentication</span>
                    <p className="text-xs text-muted-foreground">Add an extra layer of security</p>
                  </div>
                  <Switch />
                </div>

                <Button className="w-full">Update Password</Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  );
}
