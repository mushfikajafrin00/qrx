import { useListSubscriptions, useUpdateSubscription } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useMemo, useState } from "react";
import { CheckCircle, CreditCard, Download, MoreHorizontal, CalendarClock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type MarkKind = "paid" | "unpaid" | "free" | "expired";

const MARK_MAP: Record<MarkKind, { paymentStatus: "paid" | "unpaid" | "free" | "expired"; status: "active" | "inactive" | "expired"; label: string }> = {
  paid: { paymentStatus: "paid", status: "active", label: "Mark Paid" },
  unpaid: { paymentStatus: "unpaid", status: "inactive", label: "Mark Unpaid" },
  free: { paymentStatus: "free", status: "active", label: "Mark Free" },
  expired: { paymentStatus: "expired", status: "expired", label: "Mark Expired" },
};

export default function AdminSubscriptionsPage() {
  const { toast } = useToast();
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [extendDates, setExtendDates] = useState<Record<number, string>>({});

  const { data, refetch } = useListSubscriptions({});
  const update = useUpdateSubscription();

  const subscriptions = useMemo(() => data || [], [data]);

  const filtered = useMemo(() => subscriptions.filter(s => {
    if (paymentFilter !== "all" && s.paymentStatus !== paymentFilter) return false;
    if (search && !(s.doctorName ?? `Doctor #${s.doctorId}`).toLowerCase().includes(search.toLowerCase())) return false;
    if (dateFrom && (!s.endDate || s.endDate < dateFrom)) return false;
    if (dateTo && (!s.endDate || s.endDate > dateTo)) return false;
    return true;
  }), [subscriptions, paymentFilter, search, dateFrom, dateTo]);

  const handleMark = async (id: number, kind: MarkKind) => {
    const m = MARK_MAP[kind];
    try {
      await update.mutateAsync({ id, data: { paymentStatus: m.paymentStatus, status: m.status } });
      toast({ title: m.label.replace("Mark", "Marked as") });
      refetch();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleExtend = async (id: number) => {
    const date = extendDates[id];
    if (!date) {
      toast({ title: "Pick an expiry date first", variant: "destructive" });
      return;
    }
    try {
      await update.mutateAsync({ id, data: { endDate: date, status: "active" } });
      toast({ title: "Expiry extended" });
      setExtendDates(d => { const next = { ...d }; delete next[id]; return next; });
      refetch();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const exportCsv = () => {
    const header = ["Doctor", "BMDC Years", "Fee", "Payment", "Status", "Start Date", "Valid Until"];
    const rows = filtered.map(s => [
      s.doctorName ?? `Doctor #${s.doctorId}`,
      String(s.bmdcValidityYears ?? ""),
      s.fee === 0 ? "Free" : String(s.fee),
      s.paymentStatus,
      s.status,
      s.startDate ?? "",
      s.endDate ?? "",
    ]);
    const csv = [header, ...rows]
      .map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscriptions-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Subscriptions</h1>
            <p className="text-muted-foreground mt-1">Manage doctor subscription payments</p>
          </div>
          <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="mr-2 h-4 w-4" />Export CSV
          </Button>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Payment Status</Label>
                <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                  <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payments</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Doctor Name</Label>
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctor..." />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Expiry From</Label>
                <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Expiry To</Label>
                <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Subscriptions ({filtered.length})</CardTitle></CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor</TableHead>
                  <TableHead>BMDC Years</TableHead>
                  <TableHead>Fee</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Valid Until</TableHead>
                  <TableHead className="min-w-[260px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(sub => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium text-sm">{sub.doctorName || `Doctor #${sub.doctorId}`}</TableCell>
                    <TableCell>{sub.bmdcValidityYears} yrs</TableCell>
                    <TableCell>
                      <span className={sub.fee === 0 ? "text-green-600 font-medium" : "font-medium"}>
                        {sub.fee === 0 ? "Free" : `৳${sub.fee}`}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        sub.paymentStatus === "paid" ? "default" :
                        sub.paymentStatus === "free" ? "outline" :
                        sub.paymentStatus === "expired" ? "destructive" : "secondary"
                      }>
                        {sub.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={sub.status === "active" ? "default" : sub.status === "expired" ? "destructive" : "secondary"}>{sub.status}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{sub.endDate || "—"}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Input
                            type="date"
                            className="h-8 w-[140px]"
                            value={extendDates[sub.id] ?? ""}
                            onChange={e => setExtendDates(d => ({ ...d, [sub.id]: e.target.value }))}
                          />
                          <Button size="sm" variant="outline" onClick={() => handleExtend(sub.id)} disabled={update.isPending}>
                            <CalendarClock className="mr-1 h-3.5 w-3.5" />Extend
                          </Button>
                        </div>
                        {sub.paymentStatus === "unpaid" && sub.fee > 0 && (
                          <Button size="sm" variant="outline" className="text-green-600 border-green-300 hover:bg-green-50" onClick={() => handleMark(sub.id, "paid")} disabled={update.isPending}>
                            <CheckCircle className="mr-1 h-3.5 w-3.5" />Mark Paid
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleMark(sub.id, "paid")}>Mark Paid</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleMark(sub.id, "unpaid")}>Mark Unpaid</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleMark(sub.id, "free")}>Mark Free</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleMark(sub.id, "expired")}>Mark Expired</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filtered.length === 0 && (
              <div className="py-10 text-center text-muted-foreground">
                <CreditCard className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p>No subscriptions found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
