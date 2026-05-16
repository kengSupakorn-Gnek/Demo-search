import React, { useState } from 'react';
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface FileUploadProps {
  onUploadSuccess: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setError('Please upload a PDF file');
        return;
      }
      setFile(selectedFile);
      setError(null);
      setStatus('idle');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post('http://localhost:8080/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setStatus('success');
      setFile(null);
      onUploadSuccess();
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err) {
      setStatus('error');
      setError('Failed to upload file. Make sure the backend is running.');
      console.error(err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Upload className="w-5 h-5 text-blue-600" />
        Upload New Document
      </h2>

      <div className={`border-2 border-dashed rounded-xl p-8 transition-colors text-center ${file ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
        {!file ? (
          <label className="cursor-pointer">
            <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
            <div className="flex flex-col items-center">
              <Upload className="w-10 h-10 text-slate-400 mb-3" />
              <p className="text-slate-600 font-medium">Click to select a PDF</p>
              <p className="text-slate-400 text-sm mt-1">Maximum size: 50MB</p>
            </div>
          </label>
        ) : (
          <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-blue-200 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Upload className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-slate-800 truncate max-w-[200px]">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <button onClick={() => setFile(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {status === 'success' && (
        <div className="mt-4 p-3 bg-green-50 border border-green-100 rounded-lg flex items-center gap-2 text-green-600 text-sm">
          <CheckCircle2 className="w-4 h-4" />
          File uploaded and queued for processing!
        </div>
      )}

      <button
        disabled={!file || status === 'uploading'}
        onClick={handleUpload}
        className={`w-full mt-6 py-3 rounded-xl font-semibold transition-all ${!file || status === 'uploading' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200'}`}
      >
        {status === 'uploading' ? 'Uploading...' : 'Upload & Process'}
      </button>
    </div>
  );
};

export default FileUpload;
