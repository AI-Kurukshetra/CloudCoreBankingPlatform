import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Settings"
        description="Manage roles, permissions, and product configuration."
      />

      <Tabs defaultValue="roles" className="space-y-4">
        <TabsList>
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
          <TabsTrigger value="pricing">Fees & Rates</TabsTrigger>
          <TabsTrigger value="fraud">Fraud Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="roles">
          <Card>
            <CardHeader>
              <CardTitle>Role Access</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="font-semibold">Admin</p>
                  <p className="text-sm text-slate-500">
                    Full access to all modules.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="font-semibold">Bank Operator</p>
                  <p className="text-sm text-slate-500">
                    Customer, accounts, and transactions.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="font-semibold">Auditor</p>
                  <p className="text-sm text-slate-500">
                    Read-only compliance and reports.
                  </p>
                </div>
              </div>
              <Button variant="outline">Manage roles</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader>
              <CardTitle>Product Configuration</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="monthly_fee">Monthly account fee</Label>
                <Input id="monthly_fee" placeholder="$12.00" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="interest_rate">Savings interest rate</Label>
                <Input id="interest_rate" placeholder="3.20%" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="overdraft_fee">Overdraft fee</Label>
                <Input id="overdraft_fee" placeholder="$35.00" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="wire_fee">Wire transfer fee</Label>
                <Input id="wire_fee" placeholder="$18.00" />
              </div>
              <Button className="md:col-span-2">Save configuration</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fraud">
          <Card>
            <CardHeader>
              <CardTitle>AI Fraud Detection Rules</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="high_value">High-value threshold</Label>
                <Input id="high_value" placeholder="$10,000" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="withdrawal_limit">Rapid withdrawal count</Label>
                <Input id="withdrawal_limit" placeholder="3" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="transfer_threshold">Transfer threshold</Label>
                <Input id="transfer_threshold" placeholder="$5,000" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="review_interval">Review interval</Label>
                <Input id="review_interval" placeholder="15 minutes" />
              </div>
              <Button className="md:col-span-2">Update rules</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
