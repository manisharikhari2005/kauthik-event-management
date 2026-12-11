"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export type OrganizationProfile = {
  id: string;
  name: string;
  email: string;
};

type OrganizationSession = {
  token: string;
  organization: OrganizationProfile;
};

export function isOrganizationProfile(
  value: unknown,
): value is OrganizationProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;
  return (
    typeof profile.id === "string" &&
    typeof profile.name === "string" &&
    typeof profile.email === "string"
  );
}

export function useOrganizationSession() {
  const router = useRouter();
  const [session, setSession] = useState<OrganizationSession | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("kauthik_token");
    const storedOrganization = localStorage.getItem("kauthik_organization");

    if (!token || !storedOrganization) {
      router.replace("/login");
      setChecking(false);
      return;
    }

    try {
      const organization: unknown = JSON.parse(storedOrganization);
      if (!isOrganizationProfile(organization)) {
        throw new Error("Stored organization profile is invalid");
      }
      setSession({ token, organization });
    } catch {
      localStorage.removeItem("kauthik_token");
      localStorage.removeItem("kauthik_organization");
      router.replace("/login");
    } finally {
      setChecking(false);
    }
  }, [router]);

  return { session, checking };
}
