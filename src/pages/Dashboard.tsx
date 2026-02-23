import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Building2, 
  Globe2, 
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  FileText
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collection, query, where, getDocs, limit, orderBy } from "firebase/firestore";
import { getFirebaseDb } from "../firebase/config";
import { COUNTRIES, getCurrencySymbol } from "../constants";

const StatCard = ({ title, value, icon: Icon, trend, trendValue, symbol }: any) => (
  <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-100">
    <div className="flex items-center justify-between">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-50 text-zinc-600">
        <Icon size={24} />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-xs font-medium ${trend === 'up' ? 'text-emerald-600' : 'text-red-600'}`}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trendValue}
        </div>
      )}
    </div>
    <div className="mt-4">
      <p className="text-sm font-medium text-zinc-500">{title}</p>
      <h3 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900">
        {symbol}{value}
      </h3>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const { role, country: userCountry, outlet: userOutlet } = useAuth();
  const [country, setCountry] = useState(userCountry || "All");
  const [outlet, setOutlet] = useState(userOutlet || "All");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [outlets, setOutlets] = useState<any[]>([]);
  const [recentDocs, setRecentDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const symbol = country !== "All" ? getCurrencySymbol(country) : "$";

  useEffect(() => {
    fetchOutlets();
    fetchRecentDocuments();
  }, [country, outlet]);

  const fetchOutlets = async () => {
    try {
      const db = getFirebaseDb();
      let q = query(collection(db, "outlets"), orderBy("name", "asc"));
      if (country !== "All") q = query(q, where("country", "==", country));
      const querySnapshot = await getDocs(q);
      setOutlets(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching outlets:", error);
    }
  };

  const fetchRecentDocuments = async () => {
    setLoading(true);
    try {
      const db = getFirebaseDb();
      let q = query(collection(db, "documents"), orderBy("createdAt", "desc"), limit(5));
      if (country !== "All") q = query(q, where("country", "==", country));
      if (outlet !== "All") q = query(q, where("outlet", "==", outlet));
      const querySnapshot = await getDocs(q);
      setRecentDocs(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching recent docs:", error);
    } finally {
      setLoading(false);
    }
  };

  // Stats (Real data would be aggregated from Firestore, using 0 as placeholder for now)
  const stats = [
    { title: "Total Sales", value: "0", icon: TrendingUp, trend: null, trendValue: null, symbol },
    { title: "Ad Spend", value: "0", icon: TrendingDown, trend: null, trendValue: null, symbol },
    { title: "Bank Inflow", value: "0", icon: DollarSign, trend: null, trendValue: null, symbol },
    { title: "Bank Outflow", value: "0", icon: DollarSign, trend: null, trendValue: null, symbol },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Filters */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Financial Overview</h1>
          <p className="text-sm text-zinc-500">Real-time performance metrics across outlets</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-zinc-200">
            <Globe2 size={16} className="text-zinc-400" />
            <select 
              value={country} 
              onChange={(e) => {
                setCountry(e.target.value);
                setOutlet("All");
              }}
              disabled={!!userCountry}
              className="bg-transparent text-sm font-medium outline-none disabled:opacity-50"
            >
              <option value="All">All Countries</option>
              {COUNTRIES.map(c => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-zinc-200">
            <Building2 size={16} className="text-zinc-400" />
            <select 
              value={outlet} 
              onChange={(e) => setOutlet(e.target.value)}
              disabled={!!userOutlet}
              className="bg-transparent text-sm font-medium outline-none disabled:opacity-50"
            >
              <option value="All">All Outlets</option>
              {outlets.map(o => (
                <option key={o.id} value={o.name}>{o.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-zinc-200">
            <Calendar size={16} className="text-zinc-400" />
            <input 
              type="month" 
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none"
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      {/* Recent Activity / Charts Placeholder */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-100">
          <h3 className="text-lg font-semibold text-zinc-900">Sales Performance</h3>
          <div className="mt-8 flex h-64 items-center justify-center rounded-xl bg-zinc-50 border-2 border-dashed border-zinc-200">
            <p className="text-sm text-zinc-400">Aggregated data visualization will appear here</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-100">
          <h3 className="text-lg font-semibold text-zinc-900">Recent Uploads</h3>
          <div className="mt-6 space-y-4">
            {loading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="h-16 w-full animate-pulse rounded-lg bg-zinc-50"></div>
              ))
            ) : recentDocs.length === 0 ? (
              <div className="py-12 text-center text-xs text-zinc-500 border border-dashed border-zinc-100 rounded-lg">
                No recent documents found.
              </div>
            ) : (
              recentDocs.map((doc) => (
                <div key={doc.id} className="flex items-center gap-3 rounded-lg border border-zinc-100 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <FileText size={20} />
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate text-sm font-medium text-zinc-900">{doc.fileName}</span>
                    <span className="text-xs text-zinc-500">{doc.outlet} • {doc.month}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
