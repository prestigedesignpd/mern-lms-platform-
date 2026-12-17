import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  ShoppingCart,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { paymentService } from "@/services/payment.service";
import type { StudentPaymentItem } from "@/types/student.types";

export function PaymentHistoryPage() {
  const [timeFilter, setTimeFilter] = useState<"all" | "30d" | "90d">("all");
  const [selectedReceipt, setSelectedReceipt] =
    useState<StudentPaymentItem | null>(null);

  const historyQuery = useQuery({
    queryKey: ["student-payment-history"],
    queryFn: () => paymentService.getPaymentHistory(),
  });

  const payments: StudentPaymentItem[] = useMemo(
    () =>
      (historyQuery.data ?? []).map((p) => {
        const dt = p.paidAt ? new Date(p.paidAt) : new Date();
        return {
          id: p.id,
          date: dt.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          time: dt.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          }),
          courseTitle: p.courseTitle,
          thumbnailUrl:
            "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
          amount: p.amount,
          method: "Paystack",
          status: p.status === "refunded" ? "Refunded" : "Completed",
          reference: p.reference,
        };
      }),
    [historyQuery.data]
  );

  const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);
  const completedCount = payments.filter((p) => p.status === "Completed").length;

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Payment History
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Track all your payments and transactions.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Payment history illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Spent"
          value={`$${totalSpent.toFixed(2)}`}
          icon={CreditCard}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Total Purchases"
          value={String(payments.length)}
          icon={ShoppingCart}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Successful Payments"
          value={String(completedCount)}
          icon={CheckCircle2}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
        <StatsCard
          label="Last Payment"
          value={payments[0]?.date ?? "—"}
          icon={Calendar}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
      </div>

      {/* Transactions Section */}
      <section className="border border-border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
          <h2 className="text-base font-semibold text-foreground">
            Transactions
          </h2>
          <select
            aria-label="Filter transactions by time"
            value={timeFilter}
            onChange={(e) =>
              setTimeFilter(e.target.value as "all" | "30d" | "90d")
            }
            className="h-9 border border-border bg-surface-subtle px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
          >
            <option value="all">All Time</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>

        {/* Mobile Card List */}
        {historyQuery.isLoading ? (
          <div className="p-5">
            <LoadingState message="Loading payment history..." />
          </div>
        ) : historyQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description="Unable to load payment history."
              onRetry={() => historyQuery.refetch()}
            />
          </div>
        ) : payments.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No transactions yet"
              description="Your course purchase receipts will appear here after checkout."
            />
          </div>
        ) : (
          <div className="divide-y divide-border md:hidden">
          {payments.map((payment) => (
            <div key={payment.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={payment.thumbnailUrl}
                    alt={payment.courseTitle}
                    className="size-11 shrink-0 object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      {payment.courseTitle}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {payment.date} · {payment.time}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  ${payment.amount.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[11px] text-muted-foreground">
                  {payment.reference}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedReceipt(payment)}
                  className="h-8 rounded-none px-3 text-xs font-semibold"
                >
                  <FileText className="size-3" />
                  <span>View Receipt</span>
                </Button>
              </div>
            </div>
          ))}
          </div>
        )}

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Description</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Transaction ID</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-muted/30">
                  <td className="p-4">
                    <p className="font-semibold text-foreground">
                      {payment.date}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {payment.time}
                    </p>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={payment.thumbnailUrl}
                        alt={payment.courseTitle}
                        className="size-10 shrink-0 object-cover"
                      />
                      <div>
                        <p className="font-bold text-foreground">
                          {payment.courseTitle}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Course Purchase · {payment.method}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-foreground">
                    ${payment.amount.toFixed(2)}
                  </td>
                  <td className="p-4">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                        payment.status === "Completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-800"
                      )}
                    >
                      <CheckCircle2 className="size-3" />
                      {payment.status}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-xs text-muted-foreground">
                    {payment.reference}
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedReceipt(payment)}
                      className="h-8 rounded-none px-3 text-xs font-semibold"
                    >
                      <FileText className="size-3.5 text-primary" />
                      <span>View Receipt</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Support Strip */}
      <section className="flex flex-col items-start justify-between gap-4 border border-primary/15 bg-surface-lavender/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-white text-primary">
            <CreditCard className="size-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Need help with your payment?
            </h2>
            <p className="text-xs text-muted-foreground">
              Contact our support team for assistance.
            </p>
          </div>
        </div>
        <Button
          render={<Link to="/contact" />}
          className="h-9 w-full shrink-0 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:w-auto"
        >
          <span>Contact Support</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </section>

      {/* Receipt Preview Modal */}
      {selectedReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="w-full max-w-md border border-border bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3
                id="receipt-modal-title"
                className="text-sm font-semibold text-foreground"
              >
                Payment Receipt
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                aria-label="Close receipt"
                className="inline-flex size-8 items-center justify-center text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <dl className="mt-4 divide-y divide-border/70 text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Course</dt>
                <dd className="font-bold text-foreground">
                  {selectedReceipt.courseTitle}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Reference</dt>
                <dd className="font-mono font-semibold text-foreground">
                  {selectedReceipt.reference}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Date</dt>
                <dd className="font-semibold text-foreground">
                  {selectedReceipt.date} · {selectedReceipt.time}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Method</dt>
                <dd className="font-semibold text-foreground">
                  {selectedReceipt.method}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Amount Paid</dt>
                <dd className="text-sm font-semibold text-primary">
                  ${selectedReceipt.amount.toFixed(2)}
                </dd>
              </div>
            </dl>

            <Button
              type="button"
              onClick={() => window.print()}
              className="mt-5 h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              Print Receipt
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
