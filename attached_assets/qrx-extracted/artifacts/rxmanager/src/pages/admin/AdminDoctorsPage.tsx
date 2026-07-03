import { useState } from "react";
import { useListAllDoctors, useApproveDoctor, useRejectDoctor, useFeatureDoctor } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, CheckCircle, XCircle, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_BADGE: Record<string, "default" | "secondary" | "destructive"> = {
  approved: "default",
  pending: "secondary",
  rejected: "destructive",
};

export default function AdminDoctorsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, refetch } = useListAllDoctors({ status: status && status !== "all" ? status : undefined, page, limit: 20 });
  const approve = useApproveDoctor();
  const reject = useRejectDoctor();
  const feature = useFeatureDoctor();

  const handleApprove = async (id: number) => {
    try { await approve.mutateAsync({ id }); toast({ title: "Doctor approved" }); refetch(); }
    catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const handleReject = async (id: number) => {
    try { await reject.mutateAsync({ id }); toast({ title: "Doctor rejected" }); refetch(); }
    catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const handleFeature = async (id: number, isFeatured: boolean) => {
    try { await feature.mutateAsync({ id, data: { isFeatured: !isFeatured } }); toast({ title: !isFeatured ? "Featured" : "Unfeatured" }); refetch(); }
    catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const doctors = (data?.doctors || []).filter(doc =>
    !search || doc.name.toLowerCase().includes(search.toLowerCase()) || (doc.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">All Doctors</h1>
          <p className="text-muted-foreground mt-1">Manage doctor registrations and approvals</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Filter by name, email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <Select value={status} onValueChange={v => { setStatus(v); setPage(1); }}>
            <SelectTrigger className="w-40"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Doctors ({data?.total ?? 0})</CardTitle></CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Dept</TableHead>
                  <TableHead>BMDC</TableHead>
                  <TableHead>Fee (৳)</TableHead>
                  <TableHead>Sub Fee</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {doctors.map(doc => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{doc.name}</span>
                        {doc.isFeatured && <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{doc.email}</TableCell>
                    <TableCell className="text-sm">{doc.departmentName || "—"}</TableCell>
                    <TableCell className="text-sm font-mono">{doc.bmdcNumber || "—"}</TableCell>
                    <TableCell className="text-sm">৳{doc.consultationFee || 0}</TableCell>
                    <TableCell className="text-sm">
                      <span className={doc.subscriptionFee === 0 ? "text-green-600 font-medium" : "text-orange-600 font-medium"}>
                        {doc.subscriptionFee === 0 ? "Free" : `৳${doc.subscriptionFee}`}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[doc.approvalStatus || "pending"]}>{doc.approvalStatus}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {doc.approvalStatus === "pending" && (
                          <>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600" onClick={() => handleApprove(doc.id)} title="Approve">
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleReject(doc.id)} title="Reject">
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        {doc.approvalStatus === "approved" && (
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleReject(doc.id)} title="Revoke">
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {doc.approvalStatus === "rejected" && (
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600" onClick={() => handleApprove(doc.id)} title="Re-approve">
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className={`h-7 w-7 ${doc.isFeatured ? "text-amber-500" : "text-muted-foreground"}`} onClick={() => handleFeature(doc.id, doc.isFeatured || false)} title={doc.isFeatured ? "Unfeature" : "Feature"}>
                          <Star className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {(!data || data.doctors.length === 0) && (
              <div className="py-10 text-center text-muted-foreground">No doctors found</div>
            )}
          </CardContent>
        </Card>

        {data && data.total > 20 && (
          <div className="flex justify-center gap-2">
            <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="px-4 py-2 text-sm">Page {page} of {Math.ceil(data.total / 20)}</span>
            <Button variant="outline" disabled={page >= Math.ceil(data.total / 20)} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
