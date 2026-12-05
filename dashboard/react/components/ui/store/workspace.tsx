import { useState } from "react";
import { createFixture } from "./fixture";
import { Pos } from "./pos";
import { ProductManager } from "./products";
import { History } from "./history";
import { StoreAnalytics } from "./analytics";

export default function StoreWorkspace({ page, route }: { page: string; route: string }) {
  const [service] = useState(createFixture);
  const [state, setState] = useState(service.read);
  const refresh = () => setState(service.read());
  if (!["pos", "transactions", "catalog", "overview", "reports", "quality"].includes(page)) return null;
  return <div className="store-workspace">
    <p className="store-banner" role="note"><strong>Simulasi lokal</strong> · Gunakan data rekaan. Perubahan hanya tersedia sampai halaman dimuat ulang atau Anda keluar. Tidak ada transaksi atau unggahan ke server.</p>
    {page === "catalog" && <ProductManager key={route} products={state.products} startAdd={new URLSearchParams(route.split("?")[1]).get("action") === "add"} save={product => { service.saveProduct(product); refresh(); }} />}
    {page === "pos" && <Pos products={state.products} save={(draft, key, quote) => {
      const order = service.saveOrder(draft, key, quote); refresh(); return order;
    }} />}
    {page === "transactions" && <History orders={state.orders} cancel={(id, reason) => { service.cancel(id, reason); refresh(); }}
      pay={(id, reference, cash) => { service.confirmPayment(id, reference, cash); refresh(); }} />}
    {(page === "overview" || page === "reports" || page === "quality") &&
      <StoreAnalytics key={page} view={page} state={state} refresh={refresh} />}
  </div>;
}
