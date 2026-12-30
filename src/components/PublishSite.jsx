import React, { useState } from "react";
import { toast } from "react-toastify";
import { SiteContentService } from "../services/firebaseServices";

const PublishSite = () => {
  const [busy, setBusy] = useState(false);
  const publish = async () => {
    setBusy(true);
    try {
      const hook = await SiteContentService.getPublishHook();
      if (!hook) {
        toast.info("Add your host's publish link on the Site Content page first.");
        return;
      }
      // Hosts do not let the browser read the answer, only send the request.
      await fetch(hook, { method: "POST", mode: "no-cors" });
      toast.success("Rebuild requested. The website should update in a few minutes.");
    } catch (error) {
      console.error(error);
      toast.error("Could not reach the publish link.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={publish} disabled={busy} className="border border-slate-300 bg-white text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 disabled:opacity-50">
      {busy ? "Sending..." : "Publish website"}
    </button>
  );
};
export default PublishSite;
