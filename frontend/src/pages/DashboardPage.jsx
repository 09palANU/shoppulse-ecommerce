import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Loader2, Trash2, XCircle } from "lucide-react";
import api from "../api";

export default function DashboardPage({ user, cart, setCart }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState("221B Residency Road, Bengaluru");
  const [msg, setMsg] = useState("");

  const load = () => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    api.get("/orders/my").then((r) => setRecords(r.data?.data || [])).catch(() => setRecords([])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [user]);

  const handleCheckoutCart = async () => {
    setMsg("");
    for (const item of cart) {
      await api.post("/orders", { targetId: item.targetId, variantLabel: item.variantLabel, quantity: item.quantity, shippingAddress: address });
    }
    setCart([]);
    setMsg("Order placed from shopping cart!");
    load();
  };

  const handleCancel = async (id) => {
    try {
      await api.put(`/orders/${id}/cancel`);
      setMsg("Order cancelled and stock restored.");
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || "Could not cancel");
    }
  };

  if (!user) return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
      <h1 className="text-2xl font-bold text-white">Sign in to view your Orders</h1>
      <Link to="/login" className="inline-block rounded-sm px-5 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: "#e11d48" }}>Go to Sign In</Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><h1 className="text-2xl font-bold text-white">My Orders &amp; Cart</h1><p className="text-sm text-zinc-400">{user.name} · {user.userCode}</p></div>
        <Link to="/" className="text-sm underline text-zinc-300">Continue Shopping</Link>
      </div>
      {msg && <div className="rounded-sm border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">{msg}</div>}

      {cart.length > 0 && (
        <div className="rounded-md border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
          <h2 className="font-semibold text-white">Shopping Cart ({cart.length})</h2>
          <div className="space-y-2">
            {cart.map((c, idx) => (
              <div key={idx} className="flex items-center justify-between border-b border-zinc-800/60 pb-2 text-sm text-zinc-300">
                <span>{c.title} ({c.variantLabel}) × {c.quantity}</span>
                <div className="flex items-center gap-3">
                  <span>${(Number(c.unitPrice) * Number(c.quantity)).toFixed(2)}</span>
                  <button type="button" onClick={() => setCart(cart.filter((_, i) => i !== idx))} className="text-zinc-500 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Shipping Address" className="flex-1 rounded-sm border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white" />
            <button type="button" onClick={handleCheckoutCart} className="rounded-sm px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: "#e11d48" }}>Checkout Cart</button>
          </div>
        </div>
      )}

      {loading ? <div className="py-12 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></div> : records.length === 0 ? (
        <div className="rounded-md border border-zinc-800 bg-zinc-900/40 p-10 text-center text-zinc-400">No orders placed yet.</div>
      ) : (
        <div className="space-y-4">
          {records.map((rec) => (
            <div key={rec._id} className="rounded-md border border-zinc-800 bg-zinc-900/60 p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs text-zinc-400">{rec.referenceCode}</span>
                <h3 className="text-base font-semibold text-white">{rec.targetTitle}</h3>
                <p className="text-xs text-zinc-400">{rec.variantLabel} · Qty {rec.quantity} · Total ${Number(rec.totalPrice).toFixed(2)}{rec.shippingAddress ? ` · Ship to: ${rec.shippingAddress}` : ""}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-sm bg-zinc-800 px-2.5 py-1 text-xs font-medium capitalize text-zinc-200">{rec.status}</span>
                {rec.status !== "cancelled" && rec.status !== "delivered" && (
                  <button type="button" onClick={() => handleCancel(rec._id)} className="inline-flex items-center gap-1 rounded-sm border border-red-500/40 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/10"><XCircle className="h-3.5 w-3.5" /> Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}