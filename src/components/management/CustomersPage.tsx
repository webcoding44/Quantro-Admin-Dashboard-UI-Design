"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Eye, Mail, Pencil, Phone, Plus, Search, Trash2, UserPlus, UsersRound } from "lucide-react";
import { useShell } from "@/lib/shell";
import { formatDate, money } from "@/lib/format";
import { matchesSearch, paginate, sortBy } from "@/lib/collections";
import { type AdminCustomer, type CustomerState } from "@/lib/admin-data";
import { useUi } from "@/components/ui";
import { useDemoStore } from "@/lib/demo-store";
import { Badge, Cell, ConfirmDialog, EmptyState, Field, Modal, PageHeading, Pagination, SelectField, StatCard, Table, TableRow, TextField, Toolbar } from "./ui";

const PAGE_SIZE = 6;

export default function CustomersPage() {
  const { query: globalQuery } = useShell();
  const { notify } = useUi();
  const { customers, orders, saveCustomer: saveCustomerRecord, removeCustomer } = useDemoStore();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All customers");
  const [sort, setSort] = useState("name-asc");
  const [page, setPage] = useState(1);
  const [formCustomer, setFormCustomer] = useState<AdminCustomer | null | "new">(null);
  const [viewing, setViewing] = useState<AdminCustomer | null>(null);
  const [viewTab, setViewTab] = useState<"profile" | "orders">("profile");
  const [confirm, setConfirm] = useState<AdminCustomer | null>(null);

  const filtered = useMemo(() => {
    const term = `${search} ${globalQuery}`.trim();
    const rows = customers.filter((customer) => matchesSearch(term, customer.name, customer.email, customer.phone) && (status === "All customers" || customer.status === status));
    return sortBy(rows, sort.startsWith("spent") ? (item) => item.totalSpent : sort.startsWith("orders") ? (item) => item.totalOrders : sort.startsWith("date") ? (item) => item.registered : (item) => item.name, sort.endsWith("desc") ? "desc" : "asc");
  }, [customers, search, globalQuery, status, sort]);
  const pagination = paginate(filtered, page, PAGE_SIZE);
  const { pages, page: currentPage, items: visible } = pagination;
  const newCustomers = customers.filter((customer) => customer.registered.startsWith("2023-12")).length;
  const returning = customers.filter((customer) => customer.totalOrders > 1).length;
  const avgValue = customers.length ? customers.reduce((sum, customer) => sum + customer.totalSpent, 0) / customers.length : 0;

  const saveCustomer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const email = String(form.get("email")).trim().toLowerCase();
    const phone = String(form.get("phone")).trim();
    if (!name || !email || !phone) return;
    const existing = formCustomer && formCustomer !== "new" ? formCustomer : null;
    if (customers.some((item) => item.email.toLowerCase() === email && item.id !== existing?.id)) { notify("That email address is already in use"); return; }
    const record: AdminCustomer = { id: existing?.id ?? Math.max(0, ...customers.map((item) => item.id)) + 1, name, email, phone, totalOrders: existing?.totalOrders ?? 0, totalSpent: existing?.totalSpent ?? 0, registered: existing?.registered ?? new Date().toISOString().slice(0, 10), status: String(form.get("status")) as CustomerState };
    saveCustomerRecord(record);
    notify(existing ? `${name}'s profile updated` : `${name} added to customers`);
    setFormCustomer(null);
  };

  const customerOrders = viewing ? orders.filter((order) => order.customerId === viewing.id || (!order.customerId && order.email === viewing.email)) : [];

  return <div className="space-y-5">
    <PageHeading title="Customers" description="Build relationships with your customer community." action={<button type="button" onClick={() => setFormCustomer("new")} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#111] px-3.5 text-xs font-semibold text-white hover:bg-neutral-800"><Plus size={15} className="text-amber-400" />Add customer</button>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total Customers" value={String(customers.length)} note="Across your demo store" icon={UsersRound} /><StatCard label="New Customers" value={String(newCustomers)} note="Joined in the last 60 days" icon={UserPlus} tone="blue" /><StatCard label="Returning Customers" value={String(returning)} note="More than one order" icon={CalendarDays} tone="green" /><StatCard label="Average Customer Value" value={money(avgValue)} note="Lifetime spend per customer" icon={Mail} tone="violet" /></div>
    <Toolbar><div className="relative min-w-[220px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><TextField value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search name, email or phone..." aria-label="Search customers" className="pl-9" /></div><SelectField aria-label="Filter customer status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="w-auto min-w-36"><option>All customers</option><option>Active</option><option>Inactive</option></SelectField><SelectField aria-label="Sort customers" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="w-auto min-w-40"><option value="name-asc">Name A to Z</option><option value="name-desc">Name Z to A</option><option value="spent-desc">Spend high to low</option><option value="orders-desc">Orders high to low</option><option value="date-desc">Newest first</option></SelectField></Toolbar>
    {visible.length ? <><Table headers={["Customer", "Phone", "Orders", "Total spent", "Registration date", "Status", "Actions"]} minWidth="min-w-[760px]">{visible.map((customer, index) => <TableRow key={customer.id}><Cell><div className="flex min-w-44 items-center gap-2.5"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${["bg-amber-100 text-amber-700", "bg-sky-100 text-sky-700", "bg-violet-100 text-violet-700", "bg-rose-100 text-rose-700"][index % 4]}`}>{customer.name.split(" ").map((part) => part[0]).join("")}</span><span className="min-w-0"><span className="block truncate font-semibold text-neutral-800">{customer.name}</span><span className="block truncate text-[10px] text-neutral-400">{customer.email}</span></span></div></Cell><Cell className="whitespace-nowrap">{customer.phone}</Cell><Cell className="font-semibold tabular-nums text-neutral-800">{customer.totalOrders}</Cell><Cell className="font-semibold tabular-nums text-neutral-800">{money(customer.totalSpent)}</Cell><Cell className="whitespace-nowrap">{formatDate(customer.registered)}</Cell><Cell><Badge>{customer.status}</Badge></Cell><Cell><div className="flex items-center gap-1"><IconAction label={`View ${customer.name}`} onClick={() => { setViewing(customer); setViewTab("profile"); }}><Eye size={15} /></IconAction><IconAction label={`Edit ${customer.name}`} onClick={() => setFormCustomer(customer)}><Pencil size={14} /></IconAction><IconAction label={`Delete ${customer.name}`} danger onClick={() => setConfirm(customer)}><Trash2 size={14} /></IconAction></div></Cell></TableRow>)}</Table><Pagination page={currentPage} pages={pages} onPage={setPage} count={filtered.length} /></> : <EmptyState title="No customers found" body="Try another search or add a customer to your demo store." />}

    {viewing && <Modal title={viewing.name} description="Customer profile and order history" onClose={() => setViewing(null)} width="max-w-2xl"><div className="mb-4 flex gap-1 rounded-xl bg-neutral-100 p-1"><button type="button" onClick={() => setViewTab("profile")} className={`rounded-lg px-3 py-2 text-xs font-semibold ${viewTab === "profile" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500"}`}>Profile</button><button type="button" onClick={() => setViewTab("orders")} className={`rounded-lg px-3 py-2 text-xs font-semibold ${viewTab === "orders" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500"}`}>Order history ({customerOrders.length})</button></div>{viewTab === "profile" ? <div className="grid gap-3 sm:grid-cols-2"><ProfileDetail icon={<Mail size={14} />} label="Email" value={viewing.email} /><ProfileDetail icon={<Phone size={14} />} label="Phone" value={viewing.phone} /><ProfileDetail icon={<CalendarDays size={14} />} label="Registered" value={viewing.registered} /><ProfileDetail icon={<UsersRound size={14} />} label="Orders and spend" value={`${viewing.totalOrders} orders · ${money(viewing.totalSpent)}`} /><div><Badge>{viewing.status}</Badge></div></div> : customerOrders.length ? <Table headers={["Order", "Product", "Date", "Amount", "Status"]} minWidth="min-w-[500px]">{customerOrders.map((order) => <TableRow key={order.id}><Cell className="font-semibold text-neutral-800">{order.id}</Cell><Cell>{order.product}</Cell><Cell>{order.date}</Cell><Cell>{money(order.amount)}</Cell><Cell><Badge>{order.status}</Badge></Cell></TableRow>)}</Table> : <div className="rounded-xl bg-neutral-50 p-5 text-center text-xs text-neutral-500">No matching demo orders yet.</div>}</Modal>}
    {formCustomer && <Modal title={formCustomer === "new" ? "Add customer" : `Edit ${formCustomer.name}`} description="Customer details are stored in this browser demo." onClose={() => setFormCustomer(null)} width="max-w-xl"><form onSubmit={saveCustomer} className="grid gap-x-4 sm:grid-cols-2"><Field label="Full name"><TextField name="name" required minLength={2} maxLength={80} defaultValue={formCustomer === "new" ? "" : formCustomer.name} placeholder="Taylor Morgan" /></Field><Field label="Email"><TextField name="email" type="email" required defaultValue={formCustomer === "new" ? "" : formCustomer.email} placeholder="taylor@example.test" /></Field><Field label="Phone"><TextField name="phone" type="tel" required pattern="[+0-9() .-]{7,24}" title="Enter a valid phone number." defaultValue={formCustomer === "new" ? "" : formCustomer.phone} placeholder="+1 (555) 010-2409" /></Field><Field label="Status"><SelectField name="status" defaultValue={formCustomer === "new" ? "Active" : formCustomer.status}><option>Active</option><option>Inactive</option></SelectField></Field><div className="mt-1 flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setFormCustomer(null)} className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-semibold">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#111] px-4 text-xs font-semibold text-white">Save customer</button></div></form></Modal>}
    {confirm && <ConfirmDialog title="Delete customer?" description={`${confirm.name}'s demo profile will be removed. Historical orders keep a customer-name snapshot.`} onClose={() => setConfirm(null)} onConfirm={() => { removeCustomer(confirm.id); notify(`${confirm.name} deleted`); setConfirm(null); }} />}
  </div>;
}

function IconAction({ label, onClick, children, danger = false }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) { return <button type="button" title={label} aria-label={label} onClick={onClick} className={`rounded-lg p-1.5 ${danger ? "text-neutral-500 hover:bg-rose-50 hover:text-rose-700" : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"}`}>{children}</button>; }
function ProfileDetail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <div className="rounded-xl bg-neutral-50 p-3"><p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-400">{icon}{label}</p><p className="mt-1 text-xs font-semibold text-neutral-800">{value}</p></div>; }
