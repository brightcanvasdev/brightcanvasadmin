import { useState, useEffect } from "react";
import { SettingsService } from "../services/firebaseServices";
import { DEFAULT_BUSINESS } from "../services/invoiceFormat";

export const useBusinessSettings = () => {
  const [businessInfo, setBusinessInfo] = useState(DEFAULT_BUSINESS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBusinessSettings();
  }, []);

  const fetchBusinessSettings = async () => {
    try {
      const settings = await SettingsService.get();
      setBusinessInfo({ ...DEFAULT_BUSINESS, ...settings });
      setError(null);
    } catch (err) {
      console.error("Error fetching business settings:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const refreshSettings = () => {
    setLoading(true);
    fetchBusinessSettings();
  };

  return {
    businessInfo,
    loading,
    error,
    refreshSettings,
  };
};
