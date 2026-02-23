import React, { useState, useEffect } from "react";
import { 
  Search, 
  Filter, 
  Download, 
  FileText, 
  ChevronLeft, 
  ChevronRight,
  ExternalLink,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collection, query, where, getDocs, orderBy, limit, startAfter } from "firebase/firestore";
import { getFirebaseDb } from "../firebase/config";
import { format } from "date-fns";
import { COUNTRIES } from "../constants";

export const Reports: React.FC = () => {
  const { role, country: userCountry, outlet: userOutlet } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [country, setCountry] = useState(userCountry || "All");
  const [outlet, setOutlet] = useState(userOutlet || "All");
  const [docType, setDocType] = useState("All");

  const [outlets, setOutlets] = useState<any[]>([]);

  // Sorting
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    fetchDocuments();
  }, [country, outlet, docType, sortField, sortOrder]);

  useEffect(() => {
    fetchOutlets();
  }, []);

  const fetchOutlets = async () => {
    try {
      const db = getFirebaseDb();
      const q = query(collection(db, "outlets"), orderBy("name", "asc"));
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOutlets(docs);
    } catch (error) {
      console.error("Error fetching outlets:", error);
    }
  };

  const filteredOutlets = outlets.filter(o => country === "All" || o.country === country);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const db = getFirebaseDb();
      let q = query(collection(db, "documents"));

      if (country !== "All") q = query(q, where("country", "==", country));
      if (outlet !== "All") q = query(q, where("outlet", "==", outlet));
      if (docType !== "All") q = query(q, where("documentType", "==", docType));

      q = query(q, orderBy(sortField, sortOrder), limit(20));

      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDocuments(docs);
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="ml-1 opacity-20" />;
    return sortOrder === "asc" ? 
      <ArrowUp size={14} className="ml-1 text-emerald-600" /> : 
      <ArrowDown size={14} className="ml-1 text-emerald-600" />;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Financial Reports</h1>
          <p className="text-sm text-zinc-500">Access and manage all uploaded financial data</p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-50">
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
        <div className="flex items-center gap-2 rounded-lg bg-zinc-50 px-3 py-1.5">
          <Filter size={14} className="text-zinc-400" />
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Filters</span>
        </div>

        <select 
          value={country} 
          onChange={(e) => setCountry(e.target.value)}
          disabled={!!userCountry}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
        >
          <option value="All">All Countries</option>
          {COUNTRIES.map(c => (
            <option key={c.name} value={c.name}>{c.name}</option>
          ))}
        </select>

        <select 
          value={outlet} 
          onChange={(e) => setOutlet(e.target.value)}
          disabled={!!userOutlet}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
        >
          <option value="All">All Outlets</option>
          {filteredOutlets.map(o => (
            <option key={o.id} value={o.name}>{o.name}</option>
          ))}
        </select>

        <select 
          value={docType} 
          onChange={(e) => setDocType(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
        >
          <option value="All">All Types</option>
          <option value="Sales Report">Sales Report</option>
          <option value="Ad Invoice">Ad Invoice</option>
          <option value="Bank Statement">Bank Statement</option>
          <option value="Tally Export">Tally Export</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              <tr>
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-zinc-100 transition-colors"
                  onClick={() => handleSort("fileName")}
                >
                  <div className="flex items-center">
                    Document <SortIcon field="fileName" />
                  </div>
                </th>
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-zinc-100 transition-colors"
                  onClick={() => handleSort("documentType")}
                >
                  <div className="flex items-center">
                    Type <SortIcon field="documentType" />
                  </div>
                </th>
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-zinc-100 transition-colors"
                  onClick={() => handleSort("country")}
                >
                  <div className="flex items-center">
                    Country/Outlet <SortIcon field="country" />
                  </div>
                </th>
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-zinc-100 transition-colors"
                  onClick={() => handleSort("month")}
                >
                  <div className="flex items-center">
                    Month <SortIcon field="month" />
                  </div>
                </th>
                {role === "owner" && (
                  <th className="px-6 py-4">
                    Outlet Details
                  </th>
                )}
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-zinc-100 transition-colors"
                  onClick={() => handleSort("createdAt")}
                >
                  <div className="flex items-center">
                    Uploaded By <SortIcon field="createdAt" />
                  </div>
                </th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={role === "owner" ? 7 : 6} className="px-6 py-4">
                      <div className="h-4 w-full rounded bg-zinc-100"></div>
                    </td>
                  </tr>
                ))
              ) : documents.length === 0 ? (
                <tr>
                  <td colSpan={role === "owner" ? 7 : 6} className="px-6 py-12 text-center text-zinc-500">
                    No documents found matching the criteria.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-zinc-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded bg-zinc-100 text-zinc-500">
                          <FileText size={16} />
                        </div>
                        <span className="font-medium text-zinc-900">{doc.fileName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                        {doc.documentType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-zinc-900">{doc.country}</span>
                        <span className="text-xs text-zinc-500">{doc.outlet}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-600">{doc.month}</td>
                    {role === "owner" && (
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-medium text-zinc-700">ID: {doc.id.slice(-6).toUpperCase()}</span>
                          <span className="text-[10px] text-zinc-500">Ref: {doc.outlet?.toLowerCase().replace(/\s+/g, '-')}-DOC</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-zinc-900">{doc.uploadedBy?.split("@")[0]}</span>
                        <span className="text-xs text-zinc-500">
                          {doc.createdAt?.toDate ? format(doc.createdAt.toDate(), "MMM d, yyyy") : "N/A"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a 
                        href={doc.fileURL} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-500 font-medium"
                      >
                        View <ExternalLink size={14} />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/50 px-6 py-4">
          <span className="text-xs text-zinc-500">Showing {documents.length} results</span>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-400 hover:text-zinc-600 disabled:opacity-50">
              <ChevronLeft size={16} />
            </button>
            <button className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-400 hover:text-zinc-600 disabled:opacity-50">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
