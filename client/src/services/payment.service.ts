import { apiClient } from "@/services/api/axios";

export interface InitializePaymentPayload {
  courseId: string;
}

export interface InitializePaymentResponse {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
}

export interface VerifyPaymentResponse {
  status: "success" | "failed" | "pending";
  reference: string;
  courseSlug?: string;
  amount: number;
  currency: string;
}

export interface PaymentHistoryItem {
  id: string;
  reference: string;
  courseTitle: string;
  amount: number;
  currency: string;
  status: "completed" | "failed" | "refunded";
  paidAt: string;
}

export interface RequestWithdrawalPayload {
  amount: number;
  method: "bank_transfer" | "paypal";
  accountDetails: string;
}

export interface EducatorWithdrawalDoc {
  _id: string;
  reference: string;
  amount: number;
  method: "bank_transfer" | "paypal";
  accountDetails: string;
  status: "pending" | "processing" | "completed" | "rejected";
  createdAt: string;
}

export interface EducatorWithdrawalsResponse {
  items: EducatorWithdrawalDoc[];
  availableBalance: number;
  minimumWithdrawalAmount: number;
}

export const paymentService = {
  async initializePayment(payload: InitializePaymentPayload) {
    const { data } = await apiClient.post<InitializePaymentResponse>(
      "/payments/initialize",
      payload
    );
    return data;
  },

  async verifyPayment(reference: string) {
    const { data } = await apiClient.get<VerifyPaymentResponse>(
      `/payments/verify/${encodeURIComponent(reference)}`
    );
    return data;
  },

  async getPaymentHistory() {
    const { data } = await apiClient.get<{ items: PaymentHistoryItem[] }>(
      "/payments/history"
    );
    return data.items;
  },

  async getEducatorWithdrawals() {
    const { data } =
      await apiClient.get<EducatorWithdrawalsResponse>("/withdrawals");
    return data;
  },

  async requestWithdrawal(payload: RequestWithdrawalPayload) {
    const { data } = await apiClient.post<{ id: string; status: string }>(
      "/withdrawals",
      payload
    );
    return data;
  },
};
