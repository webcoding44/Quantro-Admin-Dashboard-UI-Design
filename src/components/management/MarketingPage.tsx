"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Eye, Mail, Megaphone, MousePointerClick, Pause, Pencil, Play, Plus, RadioTower, Search } from "lucide-react";
import { useShell } from "@/lib/shell";
import { int, money } from "@/lib/format";
import { matchesSearch, paginate, sortBy } from "@/lib/collections";
import { type Campaign, type CampaignState } from "@/lib/admin-data";
import { useUi } from "@/components/ui";
import { useDemoStore } from "@/lib/demo-store";
import { Badge, Cell, EmptyState, Field, Modal, PageHeading, Pagination, SelectField, StatCard, Table, TableRow, TextField, Toolbar } from "./ui";

const PAGE_SIZE = 5;
const CAMPAIGN_STATES: CampaignState[] = ["Active", "Paused", "Scheduled", "Completed"];
const CAMPAIGN_TYPES = ["Email", "Social", "Paid search", "Referral"] as const;

export default function MarketingPage() {
  const { query: globalQuery } = useShell();
  const { notify } = useUi();
  const { campaigns, saveCampaign: saveCampaignRecord } = useDemoStore();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All campaigns");
  const [sort, setSort] = useState("reach-desc");
  const [page, setPage] = useState(1);
  const [formCampaign, setFormCampaign] = useState<Campaign | null | "new">(null);
  const [details, setDetails] = useState<Campaign | null>(null);

  const filtered = useMemo(() => {
    const term = `${search} ${globalQuery}`.trim();
    const rows = campaigns.filter((campaign) => matchesSearch(term, campaign.name, campaign.type) && (status === "All campaigns" || campaign.status === status));
    return sortBy(rows, sort.startsWith("budget") ? (item) => item.budget : sort.startsWith("name") ? (item) => item.name : (item) => item.reach, sort.endsWith("asc") ? "asc" : "desc");
  }, [campaigns, search, globalQuery, status, sort]);
  const pagination = paginate(filtered, page, PAGE_SIZE);
  const { pages, page: currentPage, items: visible } = pagination;
  const reach = campaigns.reduce((sum, campaign) => sum + campaign.reach, 0);
  const conversions = campaigns.reduce((sum, campaign) => sum + campaign.conversions, 0);
  const active = campaigns.filter((campaign) => campaign.status === "Active").length;
  const rate = reach ? conversions / reach * 100 : 0;
  const maxReach = Math.max(...campaigns.map((campaign) => campaign.reach), 1);

  const saveCampaign = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const startDate = String(form.get("startDate"));
    const endDate = String(form.get("endDate"));
    if (!name || startDate > endDate) { notify("Campaign end date must be after its start date"); return; }
    const budget = Number(form.get("budget"));
    const reach = Number(form.get("reach"));
    const conversions = Number(form.get("conversions"));
    if (budget < 0 || reach < 0 || conversions < 0 || conversions > reach) { notify("Campaign conversions must be between zero and reach"); return; }
    const existing = formCampaign && formCampaign !== "new" ? formCampaign : null;
    const campaign: Campaign = { id: existing?.id ?? Math.max(0, ...campaigns.map((item) => item.id)) + 1, name, type: String(form.get("type")) as Campaign["type"], startDate, endDate, budget, reach, conversions, status: String(form.get("status")) as CampaignState };
    saveCampaignRecord(campaign);
    notify(existing ? "Campaign updated" : "Campaign created");
    setFormCampaign(null);
  };

  return <div className="space-y-5">
    <PageHeading title="Marketing" description="Plan campaigns and keep an eye on their reach and results." action={<button type="button" onClick={() => setFormCampaign("new")} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#111] px-3.5 text-xs font-semibold text-white hover:bg-neutral-800"><Plus size={15} className="text-amber-400" />Create campaign</button>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total Campaigns" value={String(campaigns.length)} note="In this demo workspace" icon={Megaphone} /><StatCard label="Active Campaigns" value={String(active)} note="Currently running" icon={Play} tone="green" /><StatCard label="Total Reach" value={int(reach)} note="Combined campaign audience" icon={RadioTower} tone="blue" /><StatCard label="Conversion Rate" value={`${rate.toFixed(1)}%`} note={`${int(conversions)} recorded conversions`} icon={MousePointerClick} tone="violet" /></div>

    <section className="rounded-[20px] border border-neutral-200 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-sm font-bold">Campaign performance</h2><p className="mt-1 text-xs text-neutral-500">Reach and conversions across your mock campaigns</p></div><div className="flex items-center gap-3 text-[10px] text-neutral-500"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-amber-500" />Reach</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-neutral-800" />Conversions</span></div></div><div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">{campaigns.map((campaign) => <div key={campaign.id} className="min-w-0"><div className="mb-1.5 truncate text-[11px] font-semibold text-neutral-700" title={campaign.name}>{campaign.name}</div><div className="space-y-1.5"><div className="h-2 rounded-full bg-neutral-100"><div className="h-full rounded-full bg-amber-500" style={{ width: `${campaign.reach / maxReach * 100}%` }} /></div><div className="h-1.5 rounded-full bg-neutral-100"><div className="h-full rounded-full bg-neutral-800" style={{ width: `${campaign.reach ? campaign.conversions / campaign.reach * 100 * 8 : 0}%` }} /></div></div><div className="mt-1 text-[10px] tabular-nums text-neutral-400">{int(campaign.reach)} reached</div></div>)}</div></section>

    <Toolbar><div className="relative min-w-[220px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><TextField value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search campaign..." aria-label="Search campaigns" className="pl-9" /></div><SelectField aria-label="Filter campaign status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="w-auto min-w-40"><option>All campaigns</option>{CAMPAIGN_STATES.map((item) => <option key={item}>{item}</option>)}</SelectField><SelectField aria-label="Sort campaigns" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="w-auto min-w-36"><option value="reach-desc">Reach high to low</option><option value="reach-asc">Reach low to high</option><option value="budget-desc">Budget high to low</option><option value="name-asc">Name A to Z</option></SelectField></Toolbar>
    {visible.length ? <><Table headers={["Campaign", "Type", "Schedule", "Budget", "Reach", "Conversions", "Status", "Actions"]} minWidth="min-w-[780px]">{visible.map((campaign) => <TableRow key={campaign.id}><Cell><span className="flex items-center gap-2 font-semibold text-neutral-800"><span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600"><Mail size={15} /></span>{campaign.name}</span></Cell><Cell>{campaign.type}</Cell><Cell className="whitespace-nowrap">{campaign.startDate} – {campaign.endDate}</Cell><Cell className="font-semibold tabular-nums">{money(campaign.budget)}</Cell><Cell className="tabular-nums">{int(campaign.reach)}</Cell><Cell className="tabular-nums">{int(campaign.conversions)}</Cell><Cell><Badge>{campaign.status}</Badge></Cell><Cell><div className="flex items-center gap-1"><button type="button" aria-label={`View ${campaign.name}`} title="View details" onClick={() => setDetails(campaign)} className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"><Eye size={15} /></button><button type="button" aria-label={`Edit ${campaign.name}`} title="Edit campaign" onClick={() => setFormCampaign(campaign)} className="rounded-lg p-1.5 text-neutral-500 hover:bg-amber-50 hover:text-amber-700"><Pencil size={14} /></button><button type="button" aria-label={`${campaign.status === "Active" ? "Pause" : "Activate"} ${campaign.name}`} title={campaign.status === "Active" ? "Pause campaign" : "Activate campaign"} onClick={() => { const next: CampaignState = campaign.status === "Active" ? "Paused" : "Active"; saveCampaignRecord({ ...campaign, status: next }); notify(`${campaign.name} ${next.toLowerCase()}`); }} className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100">{campaign.status === "Active" ? <Pause size={14} /> : <Play size={14} />}</button></div></Cell></TableRow>)}</Table><Pagination page={currentPage} pages={pages} onPage={setPage} count={filtered.length} /></> : <EmptyState title="No campaigns found" body="Change the status filter or create a campaign to get started." />}

    {formCampaign && <Modal title={formCampaign === "new" ? "Create campaign" : "Edit campaign"} description="Campaign data stays in this browser demo." onClose={() => setFormCampaign(null)} width="max-w-2xl"><form onSubmit={saveCampaign} className="grid gap-x-4 sm:grid-cols-2"><Field label="Campaign name"><TextField name="name" required minLength={3} maxLength={80} defaultValue={formCampaign === "new" ? "" : formCampaign.name} placeholder="Spring collection" /></Field><Field label="Campaign type"><SelectField name="type" defaultValue={formCampaign === "new" ? "Email" : formCampaign.type}>{CAMPAIGN_TYPES.map((item) => <option key={item}>{item}</option>)}</SelectField></Field><Field label="Start date"><TextField type="date" name="startDate" required defaultValue={formCampaign === "new" ? "2024-01-01" : formCampaign.startDate} /></Field><Field label="End date"><TextField type="date" name="endDate" required defaultValue={formCampaign === "new" ? "2024-01-31" : formCampaign.endDate} /></Field><Field label="Budget"><TextField type="number" name="budget" min="0" step="0.01" required defaultValue={formCampaign === "new" ? 1000 : formCampaign.budget} /></Field><Field label="Reach"><TextField type="number" name="reach" min="0" step="1" required defaultValue={formCampaign === "new" ? 0 : formCampaign.reach} /></Field><Field label="Conversions"><TextField type="number" name="conversions" min="0" step="1" required defaultValue={formCampaign === "new" ? 0 : formCampaign.conversions} /></Field><Field label="Status"><SelectField name="status" defaultValue={formCampaign === "new" ? "Scheduled" : formCampaign.status}>{CAMPAIGN_STATES.map((item) => <option key={item}>{item}</option>)}</SelectField></Field><div className="mt-1 flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setFormCampaign(null)} className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-semibold">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#111] px-4 text-xs font-semibold text-white">Save campaign</button></div></form></Modal>}
    {details && <Modal title={details.name} description={`${details.type} campaign · ${details.startDate} through ${details.endDate}`} onClose={() => setDetails(null)} width="max-w-lg"><div className="grid grid-cols-2 gap-3"><CampaignDetail label="Budget" value={money(details.budget)} /><CampaignDetail label="Reach" value={int(details.reach)} /><CampaignDetail label="Conversions" value={int(details.conversions)} /><CampaignDetail label="Conversion rate" value={`${details.reach ? (details.conversions / details.reach * 100).toFixed(1) : "0.0"}%`} /></div><div className="mt-4"><Badge>{details.status}</Badge></div><button type="button" onClick={() => { setFormCampaign(details); setDetails(null); }} className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#111] px-4 text-xs font-semibold text-white">Edit campaign<ArrowRight size={14} /></button></Modal>}
  </div>;
}

function CampaignDetail({ label, value }: { label: string; value: string }) { return <div className="rounded-xl bg-neutral-50 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">{label}</p><p className="mt-1 text-sm font-bold text-neutral-800">{value}</p></div>; }
