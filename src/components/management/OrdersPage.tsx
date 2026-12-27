"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2, Clock3, Eye, Pencil, Search, ShoppingCart, Trash2, XCircle } from "lucide-react";
import { useShell } from "@/lib/shell";
import { formatDate, money } from "@/lib/format";
import { matchesSearch, paginate, sortBy } from "@/lib/collections";
import { type AdminOrder, type OrderState, type PaymentState } from "@/lib/admin-data";
import { useUi } from "@/components/ui";
import { useDemoStore } from "@/lib/demo-store";
import { Badge, Cell, ConfirmDialog, EmptyState, Field, Modal, PageHeading, Pagination, SelectField, StatCard, Table, TableRow, TextField, Toolbar } from "./ui";

const ORDER_STATES: OrderState[] = ["Pending", "Processing", "Completed", "Cancelled"];
const PAYMENT_STATES: PaymentState[] = ["Paid", "Pending", "Refunded"];
const PAGE_SIZE = 6;

export default function OrdersPage() {
  const { query: globalQuery } = useShell();
  const { notify } = useUi();
  const { orders, customers, products, saveOrder: persistOrder } = useDemoStore();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [payment, setPayment] = useState("All payments");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("date-desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [editing, setEditing] = useState<AdminOrder | null>(null);
  const [confirm, setConfirm] = useState<AdminOrder | null>(null);

  const filtered = useMemo(() => {
    const term = `${search} ${globalQuery}`.trim();
    const result = orders.filter((order) => matchesSearch(term, order.id, order.customer, order.email, order.product) && (status === "All statuses" || order.status === status) && (payment === "All payments" || order.payment === payment) && (!from || order.date >= from) && (!to || order.date <= to));
    return sortBy(result, sort.startsWith("date") ? (item) => item.date : sort.startsWith("amount") ? (item) => item.amount : (item) => item.id, sort.endsWith("asc") ? "asc" : "desc");
  }, [orders, search, globalQuery, status, payment, from, to, sort]);
  const pagination = paginate(filtered, page, PAGE_SIZE);
  const { pages, page: currentPage, items: visible } = pagination;
  const update = (updated: AdminOrder) => persistOrder(updated);
  const counts = { total: orders.length, pending: orders.filter((item) => item.status === "Pending").length, completed: orders.filter((item) => item.status === "Completed").length, cancelled: orders.filter((item) => item.status === "Cancelled").length };

  const saveOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const productId = Number(form.get("productId"));
    const customerId = Number(form.get("customerId"));
    const product = products.find((item) => item.id === productId);
    const customer = customers.find((item) => item.id === customerId);
    if (!product || !customer) { notify("Choose a customer and product from the demo records"); return; }
    update({ ...editing, customerId, productId, customer: customer.name, email: customer.email, product: product.name, amount, status: String(form.get("status")) as OrderState, payment: String(form.get("payment")) as PaymentState });
    notify(`${editing.id} updated`);
    setEditing(null);
  };

  return <div className="space-y-5">
    <PageHeading title="Orders" description="Manage order details, payment and fulfillment status." />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total Orders" value={counts.total.toLocaleString()} note="All demo orders" icon={ShoppingCart} />
      <StatCard label="Pending Orders" value={String(counts.pending)} note="Need attention" icon={Clock3} tone="amber" />
      <StatCard label="Completed Orders" value={String(counts.completed)} note="Successfully fulfilled" icon={CheckCircle2} tone="green" />
      <StatCard label="Cancelled Orders" value={String(counts.cancelled)} note="Cancelled in this period" icon={XCircle} tone="violet" />
    </div>

    <Toolbar>
      <div className="relative min-w-[220px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><TextField value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search orders, customers, products..." aria-label="Search orders" className="pl-9" /></div>
      <SelectField aria-label="Filter order status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="w-auto min-w-36"><option>All statuses</option>{ORDER_STATES.map((value) => <option key={value}>{value}</option>)}</SelectField>
      <SelectField aria-label="Filter payment status" value={payment} onChange={(event) => { setPayment(event.target.value); setPage(1); }} className="w-auto min-w-36"><option>All payments</option>{PAYMENT_STATES.map((value) => <option key={value}>{value}</option>)}</SelectField>
      <SelectField aria-label="Sort orders" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="w-auto min-w-36"><option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option><option value="amount-desc">Amount high to low</option><option value="amount-asc">Amount low to high</option></SelectField>
      <label className="flex h-10 items-center gap-2 rounded-xl border border-neutral-200 px-2.5 text-[10px] text-neutral-400"><CalendarDays size={14} /><span>From</span><input aria-label="Orders from date" type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} className="min-w-0 text-xs text-neutral-700 outline-none" /></label>
      <label className="flex h-10 items-center gap-2 rounded-xl border border-neutral-200 px-2.5 text-[10px] text-neutral-400"><span>To</span><input aria-label="Orders to date" type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} className="min-w-0 text-xs text-neutral-700 outline-none" /></label>
    </Toolbar>

    {visible.length ? <><Table headers={["Order ID", "Customer", "Product", "Date", "Amount", "Payment", "Order status", "Actions"]}>
      {visible.map((order) => <TableRow key={order.id}><Cell className="font-bold text-neutral-900">{order.id}</Cell><Cell><span className="block font-semibold text-neutral-800">{order.customer}</span><span className="text-[10px] text-neutral-400">{order.email}</span></Cell><Cell className="font-medium text-neutral-700">{order.product}</Cell><Cell className="whitespace-nowrap">{formatDate(order.date)}</Cell><Cell className="font-semibold tabular-nums text-neutral-800">{money(order.amount)}</Cell><Cell><Badge>{order.payment}</Badge></Cell><Cell><Badge>{order.status}</Badge></Cell><Cell><div className="flex items-center gap-1"><button type="button" title="View order details" aria-label={`View ${order.id}`} onClick={() => setSelected(order)} className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"><Eye size={15} /></button><button type="button" title="Edit order" aria-label={`Edit ${order.id}`} onClick={() => setEditing(order)} className="rounded-lg p-1.5 text-neutral-500 hover:bg-amber-50 hover:text-amber-700"><Pencil size={14} /></button><button type="button" title="Cancel order" aria-label={`Cancel ${order.id}`} onClick={() => setConfirm(order)} disabled={order.status === "Cancelled"} className="rounded-lg p-1.5 text-neutral-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30"><Trash2 size={14} /></button></div></Cell></TableRow>)}
    </Table><Pagination page={currentPage} pages={pages} onPage={setPage} count={filtered.length} /></> : <EmptyState title="No orders found" body="Try changing the search or filters to see more orders." />}

    {selected && <Modal title={`Order ${selected.id}`} description="Order detail and fulfillment status" onClose={() => setSelected(null)}><div className="grid gap-3 sm:grid-cols-2"><Detail label="Customer" value={`${selected.customer} · ${selected.email}`} /><Detail label="Product" value={selected.product} /><Detail label="Order date" value={selected.date} /><Detail label="Amount" value={money(selected.amount)} /></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><Field label="Payment status"><SelectField value={selected.payment} onChange={(event) => { const value = event.target.value as PaymentState; update({ ...selected, payment: value }); setSelected({ ...selected, payment: value }); notify(`Payment status changed to ${value}`); }}>{PAYMENT_STATES.map((value) => <option key={value}>{value}</option>)}</SelectField></Field><Field label="Order status"><SelectField value={selected.status} onChange={(event) => { const value = event.target.value as OrderState; update({ ...selected, status: value }); setSelected({ ...selected, status: value }); notify(`Order marked ${value.toLowerCase()}`); }}>{ORDER_STATES.map((value) => <option key={value}>{value}</option>)}</SelectField></Field></div><button type="button" onClick={() => { setEditing(selected); setSelected(null); }} className="mt-4 h-10 rounded-xl bg-[#111] px-4 text-xs font-semibold text-white hover:bg-neutral-800">Edit order</button></Modal>}
    {editing && <Modal title={`Edit ${editing.id}`} description="Update this order using linked demo customers and products." onClose={() => setEditing(null)} width="max-w-xl"><form onSubmit={saveOrder} className="space-y-1"><Field label="Customer"><SelectField name="customerId" required defaultValue={editing.customerId ?? customers[0]?.id}>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.email}</option>)}</SelectField></Field><Field label="Product"><SelectField name="productId" required defaultValue={editing.productId ?? products[0]?.id}>{products.filter((product) => product.status !== "Archived").map((product) => <option key={product.id} value={product.id}>{product.name} · {money(product.price)}</option>)}</SelectField></Field><Field label="Amount"><TextField name="amount" required type="number" min="0.01" step="0.01" defaultValue={editing.amount} /></Field><div className="grid gap-3 sm:grid-cols-2"><Field label="Payment status"><SelectField name="payment" defaultValue={editing.payment}>{PAYMENT_STATES.map((value) => <option key={value}>{value}</option>)}</SelectField></Field><Field label="Order status"><SelectField name="status" defaultValue={editing.status}>{ORDER_STATES.map((value) => <option key={value}>{value}</option>)}</SelectField></Field></div><div className="mt-2 flex justify-end gap-2"><button type="button" onClick={() => setEditing(null)} className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-semibold">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#111] px-4 text-xs font-semibold text-white">Save order</button></div></form></Modal>}
    {confirm && <ConfirmDialog title="Cancel this order?" description={`${confirm.id} will be marked cancelled in the local demo records.`} confirmLabel="Cancel order" onClose={() => setConfirm(null)} onConfirm={() => { persistOrder({ ...confirm, status: "Cancelled", payment: confirm.payment === "Paid" ? "Refunded" : confirm.payment }); notify(`${confirm.id} cancelled`); setConfirm(null); }} />}
  </div>;
}

function Detail({ label, value }: { label: string; value: string }) { return <div className="rounded-xl bg-neutral-50 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">{label}</p><p className="mt-1 text-xs font-semibold text-neutral-800">{value}</p></div>; }
