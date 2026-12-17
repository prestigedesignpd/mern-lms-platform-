import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Landmark,
  Send,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/services/api/axios";
import { paymentService } from "@/services/payment.service";

const PRESET_AMOUNTS = [100, 250, 500, 1000] as const;

export function WithdrawalsPage() {
  const queryClient = useQueryClient();
  const [amountInput, setAmountInput] = useState("500");
  const [method, setMethod] = useState<"Bank Transfer" | "Paystack Payout">(
    "Bank Transfer"
  );
  const [currentPage, setCurrentPage] = useState(1);

  const withdrawalsQuery = useQuery({
    queryKey: ["educator-withdrawals"],
    queryFn: () => paymentService.getEducatorWithdrawals(),
  });

  const requestMutation = useMutation({
    mutationFn: (payload: {
      amount: number;
      method: "bank_transfer" | "paypal";
      accountDetails: string;
    }) => paymentService.requestWithdrawal(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-withdrawals"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-withdrawals"] }),
      ]);
    },
  });

  const availableBalance = withdrawalsQuery.data?.availableBalance ?? 0;
  const minimumAmount = withdrawalsQuery.data?.minimumWithdrawalAmount ?? 50;

  const withdrawals = useMemo(
    () =>
      (withdrawalsQuery.data?.items ?? []).map((w) => ({
        id: w._id,
        reference: w.reference,
        date: new Date(w.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        amount: w.amount,
        method:
          w.method === "bank_transfer" ? "Bank Transfer" : "Paystack Payout",
        status:
          w.status === "completed"
            ? "Completed"
            : w.status === "rejected"
              ? "Rejected"
              : "Pending",
      })),
    [withdrawalsQuery.data?.items]
  );

  const pendingTotal = useMemo(
    () =>
      withdrawals
        .filter((w) => w.status === "Pending")
        .reduce((sum, w) => sum + w.amount, 0),
    [withdrawals]
  );

  const completedTotal = useMemo(
    () =>
      withdrawals
        .filter((w) => w.status === "Completed")
        .reduce((sum, w) => sum + w.amount, 0),
    [withdrawals]
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericAmount = Number(amountInput);
    if (!Number.isFinite(numericAmount) || numericAmount < minimumAmount) {
      toast.error(`Minimum withdrawal amount is $${minimumAmount.toFixed(2)}.`);
      return;
    }
    if (numericAmount > availableBalance) {
      toast.error(
        `Amount exceeds your available balance ($${availableBalance.toFixed(2)}).`
      );
      return;
    }

    try {
      const created = await requestMutation.mutateAsync({
        amount: numericAmount,
        method: method === "Bank Transfer" ? "bank_transfer" : "paypal",
        accountDetails: `${method} payout account`,
      });
      toast.success(
        `Withdrawal request ${created.id} submitted for Admin review.`
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to submit withdrawal request.")
      );
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Withdrawals
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Request and manage your withdrawal requests.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Withdrawals illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Available Balance"
          value={`$${availableBalance.toFixed(2)}`}
          icon={Wallet}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Pending Withdrawal"
          value={`$${pendingTotal.toFixed(2)}`}
          icon={Send}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Total Withdrawn"
          value={`$${completedTotal.toFixed(2)}`}
          icon={CheckCircle2}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
        <StatsCard
          label="Total Requests"
          value={String(withdrawals.length)}
          icon={Calendar}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
      </div>

      {/* Main Split: Request Form + Transaction History */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Request Withdrawal */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-border bg-white p-5 lg:col-span-4"
        >
          <div className="flex items-center gap-2 border-b border-border/70 pb-3">
            <Landmark className="size-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              Request Withdrawal
            </h2>
          </div>

          <div>
            <label
              htmlFor="wd-amount"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Withdrawal Amount *
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                $
              </span>
              <input
                id="wd-amount"
                type="number"
                min="100"
                step="0.01"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="h-11 w-full border border-input bg-surface-subtle pl-7 pr-3 text-base font-bold text-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10 sm:text-sm"
              />
            </div>

            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {PRESET_AMOUNTS.map((amt) => {
                const active = Number(amountInput) === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmountInput(String(amt))}
                    className={cn(
                      "border py-1.5 text-xs font-bold transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-surface-subtle text-foreground hover:border-foreground/30"
                    )}
                  >
                    ${amt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="wd-method"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Payment Method *
            </label>
            <select
              id="wd-method"
              value={method}
              onChange={(e) =>
                setMethod(
                  e.target.value as "Bank Transfer" | "Paystack Payout"
                )
              }
              className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold text-foreground focus:border-primary focus:bg-white focus:outline-none"
            >
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Paystack Payout">Paystack Payout</option>
            </select>
          </div>

          <div className="flex items-start gap-2 border border-primary/15 bg-primary-soft/60 p-3 text-[11px] text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              Minimum withdrawal amount is $100. Processing time: 1–3 business
              days.
            </span>
          </div>

          <Button
            type="submit"
            className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Send className="size-3.5" />
            <span>Request Withdrawal</span>
          </Button>
        </form>

        {/* Transaction History */}
        <div className="border border-border bg-white p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">
                Transaction History
              </h2>
            </div>
            <Link
              to="/educator/earnings"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
            >
              <span>Earnings</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Transaction ID</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {withdrawals.map((wd) => (
                  <tr key={wd.id} className="hover:bg-muted/30">
                    <td className="p-3 text-muted-foreground">{wd.date}</td>
                    <td className="p-3 font-semibold text-foreground">
                      ${wd.amount.toFixed(2)}
                    </td>
                    <td className="p-3 text-foreground">{wd.method}</td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold",
                          wd.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-indigo-50 text-primary"
                        )}
                      >
                        <span className="size-1.5 rounded-full bg-current" />
                        {wd.status}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-muted-foreground">
                      {wd.reference}
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          toast.info(`Withdrawal ${wd.reference}: ${wd.status}`)
                        }
                        className="h-7 rounded-none px-2.5 text-[11px] font-semibold"
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={1}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Secure Strip */}
      <section className="flex flex-col items-start justify-between gap-4 border border-primary/15 bg-surface-lavender/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-white text-primary">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Secure and Reliable
            </h2>
            <p className="text-xs text-muted-foreground">
              Your earnings are protected with our verified Paystack payout
              system.
            </p>
          </div>
        </div>
        <Button
          render={<Link to="/faq" />}
          className="h-9 w-full shrink-0 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:w-auto"
        >
          <span>Learn More</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </section>
    </div>
  );
}
