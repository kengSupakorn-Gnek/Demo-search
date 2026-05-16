import React, { useState } from 'react';
import { Search, Upload, FileText, Database, Settings } from 'lucide-react';
import { InstantSearch, SearchBox, Hits, Highlight, useInstantSearch } from 'react-instantsearch';
import { instantMeiliSearch } from '@meilisearch/instant-meilisearch';
import FileUpload from './components/FileUpload';
import DocumentList from './components/DocumentList';

const { searchClient } = instantMeiliSearch(
  'http://localhost:7700',
  'masterKey123',
  {
    keepZeroFacets: true,
    primaryKey: 'id',
    hybrid: {
      semanticRatio: 0.5, // 0.5 means 50% keyword, 50% meaning
    }
  }
);

function SearchResults() {
  const { results } = useInstantSearch();
  const hasResults = results && results.nbHits > 0;

  return (
    <div className="mt-8">
      {!hasResults && results.query && (
        <div className="text-center py-20 text-slate-500">
          No documents found matching "{results.query}"
        </div>
      )}
      <Hits hitComponent={Hit} />
    </div>
  );
}

function Hit({ hit }: any) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-4 hover:border-blue-300 transition-colors">
      <div className="flex items-start gap-4">
        <div className="p-2 bg-blue-50 rounded-lg">
          <FileText className="w-6 h-6 text-blue-600" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-semibold text-slate-800">{hit.filename}</h3>
            <span className="text-xs text-slate-400">Chunk {hit.chunk_index}</span>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed">
            <Highlight attribute="content" hit={hit} />
          </p>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [view, setView] = useState<'search' | 'manage'>('search');

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Database className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-900">GovSearch <span className="text-blue-600">Local</span></h1>
          </div>
          
          <nav className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setView('search')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'search' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Search
            </button>
            <button 
              onClick={() => setView('manage')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'manage' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Manage
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {view === 'search' ? (
          <InstantSearch indexName="documents" searchClient={searchClient}>
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 z-10" />
              <SearchBox 
                placeholder="Search through your documents..."
                classNames={{
                  root: 'relative',
                  input: 'w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-lg',
                  submit: 'hidden',
                  reset: 'hidden',
                }}
              />
            </div>
            <SearchResults />
          </InstantSearch>
        ) : (
          <div className="space-y-8">
            <FileUpload onUploadSuccess={() => {}} />
            <DocumentList />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
