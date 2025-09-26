import { useState, useEffect } from "react";
import { SettingsService } from "../services/firebaseServices";

export const useBusinessSettings = () => {
  const [businessInfo, setBusinessInfo] = useState({
    name: "Bright Canvas",
    email: "info@brightcanvas.in",
    phone: "(218) 356 9954",
    address: "2161 Ferrell Street, MN, 56545",
    accountNumber: "",
    bankName: "",
    swiftCode: "",
    country: "India",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBusinessSettings();
  }, []);

  const fetchBusinessSettings = async () => {
    try {
      const settings = await SettingsService.get();
      setBusinessInfo(settings);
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
