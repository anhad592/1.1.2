import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { BellRing, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PendingAlertCard() {
  const [data, setData] = useState(null);
  const [sending, setSending] = useState(false);

  const load = () => api.get("/admin/pending-alert/preview").then((r) => setData(r.data)).catch(() => setData(null));
  useEffect(() => { load(); }, []);

  const send = async () => {
    setSending(true);
    try {
      const { data: r } = await api.post("/admin/pending-alert/send");
      toast.success(`Pending alert sent to ${r.sent_to} (${r.count} slips)`);
      load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not send alert");
    } finally { setSending(false); }
  };

  const items = data?.items || [];
  return (
    <div className="bg-white border border-slate-200 rounded-sm p-5 max-w-3xl" data-testid="pending-alert-card">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="font-heading font-extrabold text-slate-900 inline-flex items-center gap-2">
            <BellRing className="w-4 h-4 text-red-700" /> Daily Pending Alert
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Every evening at <b>{data?.schedule || "20:00 IST"}</b> an email goes to <b>{data?.send_to || "the backup email"}</b> listing
            slips from the last 7 days still missing GR number or bags.
          </p>
          {data?.last_run_at && (
            <p className="text-[11px] text-slate-400 mt-1" data-testid="pending-alert-last-run">
              Last sent {new Date(data.last_run_at).toLocaleString("en-IN")} · {data.last_count} slips
            </p>
          )}
        </div>
        <Button onClick={send} disabled={sending} data-testid="pending-alert-send-btn"
                className="rounded-sm min-h-9 h-auto py-2 font-bold bg-red-700 hover:bg-red-800 text-white">
          <Send className="w-4 h-4 mr-1.5" /> {sending ? "Sending…" : "Send now"}
        </Button>
      </div>
      <div className="mt-4 border-t border-slate-100 pt-3" data-testid="pending-alert-list">
        <div className="text-[10px] uppercase tracking-[0.15em] font-bold text-slate-500 mb-2">
          Pending right now · {items.length}
        </div>
        {items.length === 0 ? (
          <div className="text-sm text-emerald-700 font-semibold">All slips complete</div>
        ) : (
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
            {items.map((i) => (
              <div key={i.slip_no} className="py-1.5 flex items-center gap-3 text-sm" data-testid={`pending-alert-row-${i.slip_no}`}>
                <span className="font-mono-num font-bold w-16">#{i.slip_no}</span>
                <span className="text-slate-500 w-16 text-xs">{i.date}</span>
                <span className="flex-1 truncate">{i.party}</span>
                <span className="text-xs font-bold text-red-700">{i.missing.join(", ")}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
