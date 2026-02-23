import React, { useState, useEffect } from "react";
import { Building2, MapPin, Store, Save, Plus, X, Loader2, Globe } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collection, addDoc, getDocs, serverTimestamp, query, orderBy } from "firebase/firestore";
import { getFirebaseDb } from "../firebase/config";
import { COUNTRIES } from "../constants";

interface Outlet {
  id: string;
  name: string;
  country: string;
  type: string;
  status: string;
}

export const OutletSettings: React.FC = () => {
  const { role } = useAuth();
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [newName, setNewName] = useState("");
  const [newCountry, setNewCountry] = useState("USA");
  const [newType, setNewType] = useState("Retail");

  useEffect(() => {
    fetchOutlets();
  }, []);

  const fetchOutlets = async () => {
    setLoading(true);
    try {
      const db = getFirebaseDb();
      const q = query(collection(db, "outlets"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Outlet));
      setOutlets(docs);
    } catch (error) {
      console.error("Error fetching outlets:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOutlet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    setIsSubmitting(true);
    try {
      const db = getFirebaseDb();
      await addDoc(collection(db, "outlets"), {
        name: newName,
        country: newCountry,
        type: newType,
        status: "Active",
        createdAt: serverTimestamp(),
      });
      
      setNewName("");
      setIsModalOpen(false);
      fetchOutlets();
    } catch (error) {
      console.error("Error adding outlet:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (role !== "owner") {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-zinc-500">You do not have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Outlet Settings</h1>
        <p className="text-sm text-zinc-500">Configure global outlets, locations, and metadata</p>
      </div>

      <div className="grid gap-8">
        <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-100">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
              <Store size={20} className="text-emerald-500" />
              Active Outlets
            </h3>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-all"
            >
              <Plus size={16} />
              Add Outlet
            </button>
          </div>

          <div className="space-y-4">
            {loading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="h-20 w-full animate-pulse rounded-xl bg-zinc-50"></div>
              ))
            ) : outlets.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 border-2 border-dashed border-zinc-100 rounded-xl">
                No outlets configured yet.
              </div>
            ) : (
              outlets.map((outlet) => (
                <div key={outlet.id} className="flex items-center justify-between rounded-xl border border-zinc-100 p-4 hover:bg-zinc-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-zinc-900">{outlet.name}</p>
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <MapPin size={12} />
                        {outlet.country} • {outlet.type}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                      {outlet.status}
                    </span>
                    <button className="text-sm font-medium text-zinc-400 hover:text-zinc-600">Edit</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Outlet Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-zinc-200">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-zinc-900">Add New Outlet</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddOutlet} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1.5">Outlet Name</label>
                <input 
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Downtown Hub"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">Country</label>
                  <select 
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                  >
                    {COUNTRIES.map(c => (
                      <option key={c.name} value={c.name}>{c.name} ({c.symbol})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1.5">Type</label>
                  <select 
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                  >
                    <option value="Retail">Retail</option>
                    <option value="Kiosk">Kiosk</option>
                    <option value="Warehouse">Warehouse</option>
                    <option value="Office">Office</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-lg border border-zinc-200 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-zinc-900 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : "Create Outlet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
