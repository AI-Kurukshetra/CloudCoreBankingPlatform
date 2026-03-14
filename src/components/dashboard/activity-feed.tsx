import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AuditLog } from "@/types";

export function ActivityFeed({ logs }: { logs: AuditLog[] }) {
  const fallbackLogs: AuditLog[] = [
    {
      id: "demo-1",
      action: "CREATE_CUSTOMER",
      actor: "system",
      description: "Created customer Chirag Chauhan",
      created_at: "Just now",
    },
    {
      id: "demo-2",
      action: "CREATE_ACCOUNT",
      actor: "system",
      description: "Opened checking account ACC-0003",
      created_at: "10 mins ago",
    },
    {
      id: "demo-3",
      action: "CREATE_TRANSACTION",
      actor: "system",
      description: "Posted deposit of $12,000",
      created_at: "24 mins ago",
    },
    {
      id: "demo-4",
      action: "APPROVE_LOAN",
      actor: "system",
      description: "Approved loan APP-0002",
      created_at: "1 hour ago",
    },
  ];

  const items = logs.length > 0 ? logs : fallbackLogs;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Activity Feed</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((log) => (
          <div key={log.id} className="flex items-start gap-3">
            <div className="mt-1 h-2 w-2 rounded-full bg-blue-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900">{log.action}</p>
              <p className="text-xs text-slate-500">{log.description}</p>
              <p className="text-[11px] text-slate-400">{log.created_at}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
