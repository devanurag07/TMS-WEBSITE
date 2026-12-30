import type { Metadata } from "next";

import { HealthCheck } from "./health-check";

export const metadata: Metadata = {
  title: "Mirror health check - Try My Style",
  robots: { index: false, follow: false },
};

export default function HealthPage() {
  return <HealthCheck />;
}
