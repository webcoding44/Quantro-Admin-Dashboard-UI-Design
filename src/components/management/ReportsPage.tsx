"use client";

import { useMemo, useState, type FormEvent } from "react";
import { BarChart3, Download, FileBarChart, FileClock, FileText, Package, Plus, Receipt, UsersRound } from "lucide-react";
import { int, money } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";
import { type GeneratedReport } from "@/lib/admin-data";
import { generateReportData, type ReportType } from "@/lib/report-data";
import { useUi } from "@/components/ui";
import { useDemoStore } from "@/lib/demo-store";
import { buildDashboardData } from "@/lib/dashboard-data";
import { Badge, Cell, EmptyState, Field, Modal, PageHeading, Table, TableRow, TextField } from "./ui";

const TYPES: { type: ReportType; description: string; icon: typeof BarChart3 }[] = [
  { type: "Sales", description: "Summary KPIs and category performance", icon: BarChart3 },
  { type: "Revenue", description: "Daily revenue within a date range", icon: FileBarChart },
  { type: "Orders", description: "Order details and fulfillment status", icon: Receipt },
  { type: "Products", description: "Catalog prices, stock and sales", icon: Package },
  { type: "Customers", description: "Customer value and order counts", icon: UsersRound },
];

export default function ReportsPage() {
  const { notify } = useUi();
  const demo = useDemoStore();
  const { reports, orders, products, customers, saveReport } = demo;
  const dashboard = useMemo(() => buildDashboardData({ orders, products, customers }), [orders, products, customers]);
  const [creating, setCreating] = useState(false);
  const [preview, setPreview] = useState<GeneratedReport | null>(null);
  const [selectedType, setSelectedType] = useState<ReportType>("Sales");
  const [error, setError] = useState("");

  const available = TYPES.length;
  const download = (report: GeneratedReport) => {
    const safeName = report.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    downloadCsv(`${safeName}-${report.id}.csv`, report.header, report.rows);
    notify(`${report.name} CSV downloaded`);
  };

  const generate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const from = String(form.get("from"));
    const to = String(form.get("to"));
    if (from > to) { setError("Start date must be on or before the end date."); return; }
    setError("");
    const built = generateReportData(selectedType, from, to, dashboard, { orders, products, customers });
    const report: GeneratedReport = { id: Date.now(), name: `${selectedType} report`, type: selectedType, from, to, generated: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }), header: built.header, rows: built.rows };
    saveReport(report);
    setCreating(false);
    setPreview(report);
    notify(`${selectedType} report generated`);
  };

  return <div className="space-y-5">
    <PageHeading title="Reports" description="Generate, preview and export useful snapshots of your demo data." action={<button type="button" onClick={() => { setSelectedType("Sales"); setCreating(true); }} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#111] px-3.5 text-xs font-semibold text-white hover:bg-neutral-800"><Plus size={15} className="text-amber-400" />Create report</button>} />
    <div className="grid gap-3 sm:grid-cols-3"><Summary label="Available report types" value={String(available)} icon={FileText} /><Summary label="Recently generated" value={String(reports.length)} icon={FileClock} /><Summary label="Export format" value="CSV" icon={Download} /></div>
    <section><div className="mb-3"><h2 className="text-sm font-bold">Available reports</h2><p className="mt-1 text-xs text-neutral-500">Choose a report category to start a new export.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{TYPES.map(({ type, description, icon: Icon }) => <button key={type} type="button" onClick={() => { setSelectedType(type); setCreating(true); }} className="group flex min-h-[118px] items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600"><Icon size={19} /></span><span className="min-w-0 flex-1"><b className="block text-sm text-neutral-800">{type} report</b><span className="mt-1 block text-xs leading-relaxed text-neutral-500">{description}</span><span className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold text-neutral-700 group-hover:text-amber-700">Set date range<Plus size={12} /></span></span></button>)}</div></section>
    <section><div className="mb-3 flex items-end justify-between gap-3"><div><h2 className="text-sm font-bold">Recently generated</h2><p className="mt-1 text-xs text-neutral-500">Reports generated in this browser session.</p></div></div>{reports.length ? <Table headers={["Report", "Date range", "Generated", "Rows", "Status", "Actions"]} minWidth="min-w-[620px]">{reports.map((report) => <TableRow key={report.id}><Cell className="font-semibold text-neutral-800">{report.name}</Cell><Cell>{report.from} – {report.to}</Cell><Cell>{report.generated}</Cell><Cell>{report.rows.length}</Cell><Cell><Badge>Ready</Badge></Cell><Cell><div className="flex gap-2"><button type="button" onClick={() => setPreview(report)} className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[10px] font-semibold hover:bg-neutral-50">Preview</button><button type="button" onClick={() => download(report)} aria-label={`Download ${report.name}`} className="rounded-lg p-1.5 text-neutral-500 hover:bg-amber-50 hover:text-amber-700"><Download size={14} /></button></div></Cell></TableRow>)}</Table> : <EmptyState title="No reports generated yet" body="Choose an available report above to build your first mock-data report." />}</section>

    {creating && <Modal title="Create report" description="Select a report type and date range. The report uses local mock data only." onClose={() => setCreating(false)} width="max-w-xl"><form onSubmit={generate} className="space-y-1"><Field label="Report type"><select value={selectedType} onChange={(event) => setSelectedType(event.target.value as ReportType)} className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-xs outline-none focus:border-amber-400">{TYPES.map((item) => <option key={item.type}>{item.type}</option>)}</select></Field><div className="grid gap-3 sm:grid-cols-2"><Field label="From"><TextField type="date" name="from" required defaultValue="2023-12-01" /></Field><Field label="To"><TextField type="date" name="to" required defaultValue="2023-12-31" /></Field></div>{error && <p role="alert" className="text-xs text-rose-600">{error}</p>}<p className="rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">Generated report data is previewed here and can be exported as CSV. Nothing is sent to a server.</p><div className="flex justify-end gap-2"><button type="button" onClick={() => setCreating(false)} className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-semibold">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#111] px-4 text-xs font-semibold text-white">Generate report</button></div></form></Modal>}
    {preview && <Modal title={`${preview.name} preview`} description={`${preview.from} – ${preview.to} · ${preview.rows.length} rows`} onClose={() => setPreview(null)} width="max-w-3xl"><div className="max-h-[55vh] overflow-auto rounded-xl border border-neutral-200"><table className="w-full min-w-[520px] border-collapse text-left text-xs"><thead className="sticky top-0 bg-neutral-50 text-[10px] uppercase text-neutral-500"><tr>{preview.header.map((heading) => <th key={heading} className="px-3 py-2.5 font-semibold">{heading}</th>)}</tr></thead><tbody>{preview.rows.slice(0, 20).map((row, index) => <tr key={index} className="border-t border-neutral-100">{row.map((value, column) => <td key={column} className="px-3 py-2 text-neutral-700">{String(value ?? "")}</td>)}</tr>)}</tbody></table></div><div className="mt-4 flex justify-end"><button type="button" onClick={() => download(preview)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#111] px-4 text-xs font-semibold text-white"><Download size={14} />Export CSV</button></div></Modal>}
  </div>;
}

function Summary({ label, value, icon: Icon }: { label: string; value: string; icon: typeof FileText }) { return <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600"><Icon size={18} /></span><div><p className="text-[11px] text-neutral-500">{label}</p><p className="mt-0.5 text-lg font-bold">{value}</p></div></div>; }
