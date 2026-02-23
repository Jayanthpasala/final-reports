import React, { useState, useEffect } from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp, getDocs, query, orderBy } from "firebase/firestore";
import { getFirebaseDb, getFirebaseStorage } from "../firebase/config";
import { COUNTRIES } from "../constants";

export const Upload: React.FC = () => {
  const { user, country: userCountry, outlet: userOutlet } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [country, setCountry] = useState(userCountry || "");
  const [outlet, setOutlet] = useState(userOutlet || "");
  const [docType, setDocType] = useState("");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  const [outlets, setOutlets] = useState<any[]>([]);
  const [fetchingOutlets, setFetchingOutlets] = useState(true);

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
    } finally {
      setFetchingOutlets(false);
    }
  };

  const filteredOutlets = outlets.filter(o => !country || o.country === country);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !country || !outlet || !docType || !month) {
      setStatus({ type: 'error', message: "Please fill all fields and select a file." });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const db = getFirebaseDb();
      const storage = getFirebaseStorage();
      
      // 1. Upload to Storage
      const storagePath = `documents/${country}/${outlet}/${month}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, storagePath);
      const snapshot = await uploadBytes(storageRef, file);
      const fileURL = await getDownloadURL(snapshot.ref);

      // 2. Save Metadata to Firestore
      await addDoc(collection(db, "documents"), {
        fileName: file.name,
        fileURL,
        storagePath,
        country,
        outlet,
        documentType: docType,
        month,
        uploadedBy: user?.email,
        uploadedById: user?.uid,
        createdAt: serverTimestamp(),
      });

      setStatus({ type: 'success', message: "Document uploaded successfully!" });
      setFile(null);
      // Reset form if needed
    } catch (error: any) {
      console.error(error);
      setStatus({ type: 'error', message: error.message || "Failed to upload document." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Upload Documents</h1>
        <p className="text-sm text-zinc-500">Submit financial reports and invoices securely</p>
      </div>

      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-100">
        <form onSubmit={handleUpload} className="space-y-6">
          {status && (
            <div className={`flex items-center gap-3 rounded-lg p-4 text-sm ${
              status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}>
              {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {status.message}
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">Country</label>
              <select 
                value={country} 
                onChange={(e) => setCountry(e.target.value)}
                disabled={!!userCountry}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                required
              >
                <option value="">Select Country</option>
                {COUNTRIES.map(c => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">Outlet</label>
              <select 
                value={outlet} 
                onChange={(e) => setOutlet(e.target.value)}
                disabled={!!userOutlet || fetchingOutlets}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white disabled:opacity-50"
                required
              >
                <option value="">Select Outlet</option>
                {filteredOutlets.map(o => (
                  <option key={o.id} value={o.name}>{o.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">Document Type</label>
              <select 
                value={docType} 
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                required
              >
                <option value="">Select Type</option>
                <option value="Sales Report">Sales Report</option>
                <option value="Ad Invoice">Ad Invoice</option>
                <option value="Bank Statement">Bank Statement</option>
                <option value="Tally Export">Tally Export</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">Reporting Month</label>
              <input 
                type="month" 
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-4 text-sm outline-none focus:border-emerald-500 focus:bg-white"
                required
              />
            </div>
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-zinc-700 mb-1.5">File Attachment</label>
            <div className={`mt-1 flex justify-center rounded-xl border-2 border-dashed px-6 py-10 transition-colors ${
              file ? 'border-emerald-200 bg-emerald-50/30' : 'border-zinc-200 hover:border-zinc-300'
            }`}>
              <div className="text-center">
                <UploadCloud className={`mx-auto h-12 w-12 ${file ? 'text-emerald-500' : 'text-zinc-400'}`} />
                <div className="mt-4 flex text-sm leading-6 text-zinc-600">
                  <label className="relative cursor-pointer rounded-md font-semibold text-emerald-600 focus-within:outline-none hover:text-emerald-500">
                    <span>{file ? 'Change file' : 'Upload a file'}</span>
                    <input 
                      type="file" 
                      className="sr-only" 
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                  </label>
                  {!file && <p className="pl-1">or drag and drop</p>}
                </div>
                <p className="text-xs leading-5 text-zinc-500">
                  {file ? file.name : 'PDF, XLS, CSV up to 10MB'}
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-zinc-900 py-3 text-sm font-semibold text-white transition-all hover:bg-zinc-800 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Uploading...
              </>
            ) : (
              "Submit Document"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
