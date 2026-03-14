import { Transaction } from "@/types";

export type FraudCheckResult = {
  isSuspicious: boolean;
  reason?: string;
};

export function detectFraud(
  transaction: Pick<Transaction, "amount" | "type">,
  recentTransactions: Pick<Transaction, "amount" | "type" | "created_at">[] = []
): FraudCheckResult {
  const highValueThreshold = 10000;
  const rapidWithdrawalThreshold = 3;
  const rapidWindowHours = 24;

  if (transaction.amount >= highValueThreshold) {
    return {
      isSuspicious: true,
      reason: `High-value transaction over $${highValueThreshold.toLocaleString()}`,
    };
  }

  if (transaction.type === "withdrawal") {
    const now = new Date();
    const recentWithdrawals = recentTransactions.filter((item) => {
      if (item.type !== "withdrawal") return false;
      const createdAt = new Date(item.created_at);
      const diffHours = Math.abs(now.getTime() - createdAt.getTime()) / 36e5;
      return diffHours <= rapidWindowHours;
    });

    if (recentWithdrawals.length >= rapidWithdrawalThreshold) {
      return {
        isSuspicious: true,
        reason: "Rapid withdrawals detected in a 24 hour window",
      };
    }
  }

  if (recentTransactions.length >= 8) {
    return {
      isSuspicious: true,
      reason: "Unusual transaction velocity detected",
    };
  }

  if (transaction.type === "transfer" && transaction.amount >= 5000) {
    return {
      isSuspicious: true,
      reason: "Large outbound transfer flagged for review",
    };
  }

  return { isSuspicious: false };
}
