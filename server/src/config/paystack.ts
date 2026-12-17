import axios from "axios";

import { env } from "./env";

export const paystackClient = axios.create({
  baseURL: "https://api.paystack.co",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

paystackClient.interceptors.request.use((config) => {
  if (
    env.PAYSTACK_SECRET_KEY &&
    env.PAYSTACK_SECRET_KEY !== "your_paystack_secret_key"
  ) {
    config.headers.Authorization = `Bearer ${env.PAYSTACK_SECRET_KEY}`;
  }
  return config;
});

export function isPaystackConfigured(): boolean {
  return Boolean(
    env.PAYSTACK_SECRET_KEY &&
      env.PAYSTACK_SECRET_KEY !== "your_paystack_secret_key"
  );
}
