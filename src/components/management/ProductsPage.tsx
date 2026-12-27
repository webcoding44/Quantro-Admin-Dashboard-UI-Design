"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Archive, Boxes, Eye, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useShell } from "@/lib/shell";
import { money } from "@/lib/format";
import { matchesSearch, paginate, sortBy } from "@/lib/collections";
import { type AdminProduct, type ProductState } from "@/lib/admin-data";
import { useUi } from "@/components/ui";
import { useDemoStore } from "@/lib/demo-store";
import { Badge, Cell, ConfirmDialog, EmptyState, Field, Modal, PageHeading, Pagination, SelectField, StatCard, Table, TableRow, TextField, Toolbar } from "./ui";

const PAGE_SIZE = 6;
const CATEGORIES = ["Electronics", "Apparel", "Accessories", "Home"];

export default function ProductsPage() {
  const { query: globalQuery } = useShell();
  const { notify } = useUi();
  const { products, saveProduct: saveProductRecord, removeProduct } = useDemoStore();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [stockFilter, setStockFilter] = useState("All stock");
  const [sort, setSort] = useState("name-asc");
  const [page, setPage] = useState(1);
  const [formProduct, setFormProduct] = useState<AdminProduct | null | "new">(null);
  const [details, setDetails] = useState<AdminProduct | null>(null);
  const [confirm, setConfirm] = useState<AdminProduct | null>(null);

  const filtered = useMemo(() => {
    const term = `${search} ${globalQuery}`.trim();
    const rows = products.filter((product) => matchesSearch(term, product.name, product.sku, product.category) && (category === "All categories" || product.category === category) && (stockFilter === "All stock" || (stockFilter === "Out of stock" ? product.stock === 0 : stockFilter === "Low stock" ? product.stock > 0 && product.stock <= 8 : product.stock > 0)));
    return sortBy(rows, sort.startsWith("price") ? (item) => item.price : sort.startsWith("stock") ? (item) => item.stock : (item) => item.name, sort.endsWith("desc") ? "desc" : "asc");
  }, [products, search, globalQuery, category, stockFilter, sort]);
  const pagination = paginate(filtered, page, PAGE_SIZE);
  const { pages, page: currentPage, items: visible } = pagination;
  const metrics = { total: products.length, active: products.filter((item) => item.status === "Active").length, out: products.filter((item) => item.stock === 0).length, low: products.filter((item) => item.stock > 0 && item.stock <= 8).length };

  const saveProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const sku = String(form.get("sku")).trim().toUpperCase();
    const price = Number(form.get("price"));
    const stock = Number(form.get("stock"));
    if (!name || !sku || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) return;
    const existing = formProduct && formProduct !== "new" ? formProduct : null;
    if (products.some((item) => item.sku.toUpperCase() === sku && item.id !== existing?.id)) { notify("That SKU is already in use"); return; }
    const product: AdminProduct = { id: existing?.id ?? Math.max(0, ...products.map((item) => item.id)) + 1, name, sku, category: String(form.get("category")), price, stock, status: String(form.get("status")) as ProductState, emoji: existing?.emoji ?? "\u{1F4E6}", description: String(form.get("description")).trim() };
    saveProductRecord(product);
    notify(existing ? `${name} updated` : `${name} added to products`);
    setFormProduct(null);
  };

  return <div className="space-y-5">
    <PageHeading title="Products" description="Manage your catalog, prices and inventory." action={<button type="button" onClick={() => setFormProduct("new")} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#111] px-3.5 text-xs font-semibold text-white hover:bg-neutral-800"><Plus size={15} className="text-amber-400" />Add product</button>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total Products" value={String(metrics.total)} note="In your demo catalog" icon={Package} /><StatCard label="Active Products" value={String(metrics.active)} note="Available for sale" icon={Boxes} tone="green" /><StatCard label="Out of Stock" value={String(metrics.out)} note="Restock to resume sales" icon={Archive} tone="violet" /><StatCard label="Low Stock" value={String(metrics.low)} note="Eight items or fewer" icon={Package} tone="blue" /></div>
    <Toolbar><div className="relative min-w-[220px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><TextField value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search product or SKU..." aria-label="Search products" className="pl-9" /></div><SelectField aria-label="Filter product category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="w-auto min-w-36"><option>All categories</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</SelectField><SelectField aria-label="Filter stock level" value={stockFilter} onChange={(event) => { setStockFilter(event.target.value); setPage(1); }} className="w-auto min-w-36"><option>All stock</option><option>In stock</option><option>Low stock</option><option>Out of stock</option></SelectField><SelectField aria-label="Sort products" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="w-auto min-w-36"><option value="name-asc">Name A to Z</option><option value="name-desc">Name Z to A</option><option value="price-desc">Price high to low</option><option value="price-asc">Price low to high</option><option value="stock-asc">Stock low to high</option></SelectField></Toolbar>
    {visible.length ? <><Table headers={["Product", "SKU", "Category", "Price", "Stock", "Status", "Actions"]} minWidth="min-w-[700px]">{visible.map((product) => <TableRow key={product.id}><Cell><div className="flex min-w-40 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-neutral-100 text-xl">{product.emoji}</span><span className="font-semibold text-neutral-800">{product.name}</span></div></Cell><Cell className="font-mono text-[11px]">{product.sku}</Cell><Cell>{product.category}</Cell><Cell className="font-semibold tabular-nums text-neutral-800">{money(product.price)}</Cell><Cell><span className={`font-semibold tabular-nums ${product.stock === 0 ? "text-rose-600" : product.stock <= 8 ? "text-amber-600" : "text-neutral-700"}`}>{product.stock}</span></Cell><Cell><Badge>{product.status}</Badge></Cell><Cell><div className="flex items-center gap-1"><IconAction label={`View ${product.name}`} onClick={() => setDetails(product)}><Eye size={15} /></IconAction><IconAction label={`Edit ${product.name}`} onClick={() => setFormProduct(product)}><Pencil size={14} /></IconAction><IconAction label={`Delete ${product.name}`} danger onClick={() => setConfirm(product)}><Trash2 size={14} /></IconAction></div></Cell></TableRow>)}</Table><Pagination page={currentPage} pages={pages} onPage={setPage} count={filtered.length} /></> : <EmptyState title="No products found" body="Adjust your search or filters, or add a product to your catalog." />}

    {formProduct && <Modal title={formProduct === "new" ? "Add product" : `Edit ${formProduct.name}`} description="Product changes are saved in this browser demo." onClose={() => setFormProduct(null)} width="max-w-2xl"><form onSubmit={saveProduct} className="grid gap-x-4 sm:grid-cols-2"><Field label="Product name"><TextField name="name" required minLength={2} maxLength={80} defaultValue={formProduct === "new" ? "" : formProduct.name} placeholder="e.g. Canvas Weekend Bag" /></Field><Field label="SKU"><TextField name="sku" required pattern="[A-Za-z0-9-]{3,20}" title="Use 3 to 20 letters, numbers or hyphens." defaultValue={formProduct === "new" ? "" : formProduct.sku} placeholder="QW-5001" /></Field><Field label="Category"><SelectField name="category" defaultValue={formProduct === "new" ? CATEGORIES[0] : formProduct.category}>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</SelectField></Field><Field label="Price"><TextField name="price" type="number" min="0.01" step="0.01" required defaultValue={formProduct === "new" ? "" : formProduct.price} /></Field><Field label="Stock quantity"><TextField name="stock" type="number" min="0" step="1" required defaultValue={formProduct === "new" ? 0 : formProduct.stock} /></Field><Field label="Status"><SelectField name="status" defaultValue={formProduct === "new" ? "Active" : formProduct.status}><option>Active</option><option>Draft</option><option>Archived</option></SelectField></Field><div className="sm:col-span-2"><Field label="Description"><textarea name="description" rows={3} maxLength={240} defaultValue={formProduct === "new" ? "" : formProduct.description} className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-amber-400" /></Field></div><div className="mt-1 flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setFormProduct(null)} className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-semibold">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#111] px-4 text-xs font-semibold text-white">Save product</button></div></form></Modal>}
    {details && <Modal title={details.name} description={`${details.category} · ${details.sku}`} onClose={() => setDetails(null)} width="max-w-lg"><div className="flex items-center gap-4 rounded-2xl bg-neutral-50 p-4"><span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-4xl shadow-sm">{details.emoji}</span><div><p className="text-xl font-bold">{money(details.price)}</p><p className="mt-1 text-xs text-neutral-500">{details.stock} units in stock</p><div className="mt-2"><Badge>{details.status}</Badge></div></div></div><p className="mt-4 text-sm leading-relaxed text-neutral-600">{details.description || "No product description has been added."}</p></Modal>}
    {confirm && <ConfirmDialog title="Delete product?" description={`${confirm.name} will be removed from the catalog. Historical orders keep their product-name snapshot.`} onClose={() => setConfirm(null)} onConfirm={() => { removeProduct(confirm.id); notify(`${confirm.name} deleted`); setConfirm(null); }} />}
  </div>;
}

function IconAction({ label, onClick, children, danger = false }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) { return <button type="button" title={label} aria-label={label} onClick={onClick} className={`rounded-lg p-1.5 ${danger ? "text-neutral-500 hover:bg-rose-50 hover:text-rose-700" : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"}`}>{children}</button>; }
