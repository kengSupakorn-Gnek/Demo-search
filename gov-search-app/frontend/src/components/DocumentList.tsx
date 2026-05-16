import React, { useEffect, useState } from 'react';
import { FileText, Trash2, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

interface Document {
  id: number;
  filename: string;
  status: string;
  total_chunks: number;
  created_at: string;
}

const DocumentList: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocuments = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/documents');
      setDocuments(response.data);
    } catch (err) {
      console.error('Failed to fetch documents', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (id: number) => {
    if (!confirm('Are you sure you want to delete this document? This will also remove it from search results.')) return;
    try {
      await axios.delete(`http://localhost:8080/api/documents/${id}`);
      fetchDocuments();
    } catch (err) {
      console.error('Failed to delete document', err);
    }
  };

  useEffect(() => {
    fetchDocuments();
    const interval = setInterval(fetchDocuments, 5000); // Poll every 5s for status updates
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className="flex justify-center py-12">
      <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
    </div>
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-slate-800">Your Documents</h2>
        <span className="text-xs font-medium px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">{documents.length} Total</span>
      </div>

      <div className="divide-y divide-slate-100">
        {documents.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500">No documents uploaded yet.</p>
          </div>
        ) : (
          documents.map((doc) => (
            <div key={doc.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-slate-800 text-sm truncate max-w-[300px]">{doc.filename}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </span>
                    <div className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      doc.status === 'completed' ? 'bg-green-50 text-green-600' :
                      doc.status === 'processing' ? 'bg-blue-50 text-blue-600' :
                      doc.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                      'bg-red-50 text-red-600'
                    }`}>
                      {doc.status === 'completed' ? <CheckCircle2 className="w-3 h-3" /> :
                       doc.status === 'processing' ? <Loader2 className="w-3 h-3 animate-spin" /> :
                       doc.status === 'pending' ? <Clock className="w-3 h-3" /> :
                       <AlertCircle className="w-3 h-3" />}
                      {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                    </div>
                    {doc.status === 'completed' && (
                      <span className="text-[11px] text-slate-500 font-medium">
                        {doc.total_chunks} chunks
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => deleteDocument(doc.id)}
                className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-all"
                title="Delete document"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DocumentList;
