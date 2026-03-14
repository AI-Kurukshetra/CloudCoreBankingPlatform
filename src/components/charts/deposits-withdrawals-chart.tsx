"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DepositWithdrawalPoint } from "@/types";

export function DepositsWithdrawalsChart({
  data,
}: {
  data: DepositWithdrawalPoint[];
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Deposits vs Withdrawals</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: -10, right: 10 }}>
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} width={40} />
            <Tooltip cursor={{ stroke: "#cbd5f5" }} />
            <Area
              type="monotone"
              dataKey="deposits"
              stroke="#2563eb"
              fill="#bfdbfe"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="withdrawals"
              stroke="#0f172a"
              fill="#e2e8f0"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
