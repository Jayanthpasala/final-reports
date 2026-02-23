import React, { useState, useEffect } from "react";
import { UserPlus, Shield, Globe2, Building2, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { getFirebaseAuth, getFirebaseDb } from "../firebase/config";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { COUNTRIES } from "../constants";

export const UserManagement: React.FC = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    displayName: "",
    role: "outlet_manager",
    country: "",
    outlet: ""
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [outlets, setOutlets] = useState<any[]>([]);

  useEffect(() => {
    fetchOutlets();
  }, []);

  const fetchOutlets = async () => {
    try {
      const db = getFirebaseDb();
      const q = query(collection(db, "outlets"), orderBy("name", "asc"));
      const querySnapshot = await getDocs(q);
      setOutlets(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching outlets:", error);
    }
  };

  const filteredOutlets = outlets.filter(o => !formData.country || o.country === formData.country);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const auth = getFirebaseAuth();
      const idToken = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/admin/create-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create user");

      setStatus({ type: 'success', message: `User ${formData.email} created successfully!` });
      setFormData({
        email: "",
        password: "",
        displayName: "",
        role: "outlet_manager",
        country: "",
        outlet: ""
      });
    } catch (error: any) {
      setStatus({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">User Management</h1>
        <p className="text-sm text-zinc-500">Create and manage internal accounts and permissions</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-100">
            <h3 className="mb-6 text-lg font-semibold text-zinc-900 flex items-center gap-2">
              <UserPlus size={20} className="text-emerald-500" />
              Create New User
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              {status && (
                <div className={`flex items-center gap-3 rounded-lg p-4 text-sm ${
                  status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                }`}>
                  {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  {status.message}
                </div>
              )}

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.displayName}
                    onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                    placeholder="john@company.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">Initial Password</label>
                  <input 
                    type="password" 
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">Role</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                    <select 
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:bg-white appearance-none"
                    >
                      <option value="accountant">Accountant</option>
                      <option value="country_manager">Country Manager</option>
                      <option value="outlet_manager">Outlet Manager</option>
                      <option value="owner">Owner</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">Country Assignment</label>
                  <div className="relative">
                    <Globe2 className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                    <select 
                      value={formData.country}
                      onChange={(e) => setFormData({...formData, country: e.target.value, outlet: ""})}
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:bg-white appearance-none"
                    >
                      <option value="">Global / N/A</option>
                      {COUNTRIES.map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">Outlet Assignment</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                    <select 
                      value={formData.outlet}
                      onChange={(e) => setFormData({...formData, outlet: e.target.value})}
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:bg-white appearance-none"
                    >
                      <option value="">All / N/A</option>
                      {filteredOutlets.map(o => (
                        <option key={o.id} value={o.name}>{o.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-zinc-900 py-3 text-sm font-semibold text-white transition-all hover:bg-zinc-800 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : "Create Account"}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-zinc-900 p-6 text-white">
            <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Role Permissions</h4>
            <div className="mt-6 space-y-4">
              <div>
                <p className="text-sm font-semibold text-emerald-400">Owner</p>
                <p className="text-xs text-zinc-400 mt-1">Full system access, user management, global visibility.</p>
              </div>
              <div className="h-px bg-zinc-800" />
              <div>
                <p className="text-sm font-semibold text-zinc-200">Accountant</p>
                <p className="text-xs text-zinc-400 mt-1">View all documents and reports. No user management.</p>
              </div>
              <div className="h-px bg-zinc-800" />
              <div>
                <p className="text-sm font-semibold text-zinc-200">Country Manager</p>
                <p className="text-xs text-zinc-400 mt-1">Visibility restricted to documents within assigned country.</p>
              </div>
              <div className="h-px bg-zinc-800" />
              <div>
                <p className="text-sm font-semibold text-zinc-200">Outlet Manager</p>
                <p className="text-xs text-zinc-400 mt-1">Visibility restricted to documents within assigned outlet.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
