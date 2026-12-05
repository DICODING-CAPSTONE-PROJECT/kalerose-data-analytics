import { createContext, useContext, createElement } from "react";
import type { ReactNode } from "react";
import {
  useState,
  useEffect,
  useCallback
} from "react";

import type {
  BusinessIntelligenceData
} from "../types/business-intelligence";

import {
  getSnapshotBusinessIntelligence
} from "../services/business-intelligence.service";

function useBusinessIntelligenceState() {

  const [data, setData] =
    useState<BusinessIntelligenceData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  const [requestVersion, setRequestVersion] =
    useState(0);

  const refresh = useCallback(() => {
    setRequestVersion(version => version + 1);
  }, []);

  useEffect(() => {

    let active = true;

    setLoading(true);
    setError(null);

    async function load() {

      try {

        const result =
          await getSnapshotBusinessIntelligence();

        if (!active) return;

        setData(result);
        setLastUpdated(new Date());

      } catch (cause) {

        if (!active) return;

        console.warn("Kalerose BI:", cause);
        setData(null);
        setLastUpdated(null);

        setError(
          "Data analisis gagal dimuat. Periksa berkas data lokal, lalu coba lagi."
        );

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };

  }, [requestVersion]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh
  };
}


type BIState = ReturnType<
  typeof useBusinessIntelligenceState
>;

const BIContext = createContext<BIState | null>(null);

export function BusinessIntelligenceProvider({
  children
}: {
  children: ReactNode;
}) {
  const state = useBusinessIntelligenceState();

  return createElement(
    BIContext.Provider,
    { value: state },
    children
  );
}

export function useBusinessIntelligence() {
  const context = useContext(BIContext);

  if (!context) {
    throw new Error(
      "BusinessIntelligenceProvider is required."
    );
  }

  return context;
}
