"use client";

import {
  ChevronDownIcon,
  EditIcon,
  FileTextIcon,
  PlusIcon,
  TrashIcon,
  UserPlusIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ACTIVITIES = [
  {
    id: 1,
    user: {
      name: "Sarah Chen",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&auto=format&fit=crop",
    },
    action: "updated",
    resource: "Premium Headphones",
    type: "edit",
    time: "2 hours ago",
    details: "Changed price from $399 to $349",
    icon: EditIcon,
  },
  {
    id: 2,
    user: {
      name: "Mike Johnson",
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&auto=format&fit=crop",
    },
    action: "created",
    resource: "Wireless Mouse",
    type: "create",
    time: "4 hours ago",
    icon: PlusIcon,
  },
  {
    id: 3,
    user: {
      name: "Emma Davis",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&auto=format&fit=crop",
    },
    action: "assigned",
    resource: "Order #1234",
    type: "assign",
    time: "6 hours ago",
    details: "Assigned to David Lee",
    icon: UserPlusIcon,
  },
  {
    id: 4,
    user: {
      name: "David Lee",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&auto=format&fit=crop",
    },
    action: "commented on",
    resource: "Design Review",
    type: "comment",
    time: "1 day ago",
    details: "Looks great! Ready to proceed.",
    icon: FileTextIcon,
  },
  {
    id: 5,
    user: {
      name: "Admin System",
      avatar: "",
    },
    action: "deleted",
    resource: "Old Product SKU-123",
    type: "delete",
    time: "2 days ago",
    icon: TrashIcon,
  },
];

function ActivityRow({
  activity,
  showLine,
}: {
  activity: (typeof ACTIVITIES)[number];
  showLine: boolean;
}) {
  const Icon = activity.icon;
  return (
    <div className="flex gap-3 px-4 py-3">
      <div className="relative flex flex-col items-center">
        {activity.user.avatar ? (
          <Avatar className="size-8">
            <AvatarImage alt={activity.user.name} src={activity.user.avatar} />
            <AvatarFallback>{activity.user.name.charAt(0)}</AvatarFallback>
          </Avatar>
        ) : (
          <div className="flex size-8 items-center justify-center rounded-full bg-muted/50">
            <Icon className="size-4 text-muted-foreground" />
          </div>
        )}
        {showLine && <div className="absolute top-8 mt-1 h-[calc(100%-2rem)] w-px bg-border" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-medium">{activity.user.name}</span>{" "}
          <span className="text-muted-foreground">{activity.action}</span>{" "}
          <span className="font-medium">{activity.resource}</span>
        </p>
        {activity.details && (
          <p className="mt-0.5 text-xs text-muted-foreground">{activity.details}</p>
        )}
        <p className="mt-0.5 text-xs text-muted-foreground/60">{activity.time}</p>
      </div>
    </div>
  );
}

export default function CrudActivityFeed() {
  return (
    <section className="mx-auto w-full max-w-2xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <h2 className="text-sm font-medium">Activity Feed</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Track changes across your workspace
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select defaultValue="all">
              <SelectTrigger className="h-7 w-28 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="edit">Edits</SelectItem>
                <SelectItem value="create">Created</SelectItem>
                <SelectItem value="delete">Deleted</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger className="h-7 w-28 text-xs">
                <SelectValue placeholder="All users" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="sarah">Sarah Chen</SelectItem>
                <SelectItem value="mike">Mike Johnson</SelectItem>
                <SelectItem value="emma">Emma Davis</SelectItem>
                <SelectItem value="david">David Lee</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Today */}
        <div>
          <div className="border-b bg-muted/30 px-4 py-1.5">
            <span className="text-xs font-medium text-muted-foreground">Today</span>
          </div>
          {ACTIVITIES.slice(0, 3).map((activity, index) => (
            <ActivityRow activity={activity} key={activity.id} showLine={index < 2} />
          ))}
        </div>

        {/* Yesterday */}
        <div>
          <div className="border-b border-t bg-muted/30 px-4 py-1.5">
            <span className="text-xs font-medium text-muted-foreground">Yesterday</span>
          </div>
          {ACTIVITIES.slice(3).map((activity, index) => (
            <ActivityRow
              activity={activity}
              key={activity.id}
              showLine={index < ACTIVITIES.slice(3).length - 1}
            />
          ))}
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 border-t bg-muted/30 px-4 py-2.5">
          <span className="text-xs text-muted-foreground">
            Today <span className="font-medium text-foreground">23</span>
          </span>
          <span className="size-1 rounded-full bg-border" />
          <span className="text-xs text-muted-foreground">
            This week <span className="font-medium text-foreground">156</span>
          </span>
          <span className="size-1 rounded-full bg-border" />
          <span className="text-xs text-muted-foreground">
            This month <span className="font-medium text-foreground">847</span>
          </span>
        </div>

        <div className="border-t px-4 py-2">
          <Button className="w-full" size="sm" variant="ghost">
            <ChevronDownIcon className="mr-1.5 size-3.5" />
            Load More
          </Button>
        </div>
      </div>
    </section>
  );
}
