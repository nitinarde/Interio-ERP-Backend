'use client';

import { useState } from 'react';
import { ReusableTable } from '@/shared/components/table';
import { ColDef } from 'ag-grid-community';
import { User } from '@/shared/components/table/types';

const API_URL = 'https://jsonplaceholder.typicode.com/users';


export default function UsersPage() {
  const [reorderedData, setReorderedData] = useState<User[]>([]);
  const [showReordered, setShowReordered] = useState(false);

  const handleRowReorder = (data: User[]) => {
    setReorderedData(data);
  };

  const handleSearch = (query: string) => {
    console.log('Search query:', query);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Users Management</h1>
            </div>
          </div>
        </div>

        <ReusableTable<User>
          columnDefs={userColumns}
          apiUrl={API_URL}
          pageSize={5}
          height="200px"
          enableExport={true}
          enableImport={true}
          enableRowSelection={true}
          enableRowDrag={true}
          onRowReorder={handleRowReorder}
          onSearchChange={handleSearch}
          loadingMessage="Loading users..."
        />

        {reorderedData.length > 0 && (
          <div className="mt-8">
            <button
              onClick={() => setShowReordered(!showReordered)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl hover:from-orange-600 hover:to-red-700 text-sm font-medium shadow-md"
            >
              {showReordered ? 'Hide' : 'Show'} Reordered Data
            </button>

            {showReordered && (
              <div className="mt-4 bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Reordered Users (New IDs)</h3>
                <div className="space-y-2">
                  {reorderedData.map((user, index) => (
                    <div key={user.id} className="flex items-center gap-4 p-3 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100">
                      <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
                        <span className="text-white font-bold text-sm">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                      <div className="text-sm text-gray-400">Old ID: {user.id}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

const userColumns: ColDef<User>[] = [
  {
    field: 'id',
    headerName: 'ID',
    width: 80,
    checkboxSelection: false,
    headerCheckboxSelection: false,
  },
  {
    field: 'name',
    headerName: 'Name',
    width: 150,
    filter: 'agTextColumnFilter',
  },
  {
    field: 'username',
    headerName: 'Username',
    width: 130,
    filter: 'agTextColumnFilter',
  },
  {
    field: 'email',
    headerName: 'Email',
    width: 220,
    filter: 'agTextColumnFilter',
    cellRenderer: (params: any) => (
      <a href={`mailto:${params.value}`} className="text-blue-600 hover:underline">
        {params.value}
      </a>
    ),
  },
  {
    field: 'address.street',
    headerName: 'Street',
    width: 200,
    filter: 'agTextColumnFilter',
  },
  {
    field: 'address.city',
    headerName: 'City',
    width: 130,
    filter: 'agTextColumnFilter',
  },
  {
    field: 'phone',
    headerName: 'Phone',
    width: 180,
    filter: 'agTextColumnFilter',
  },
  {
    field: 'website',
    headerName: 'Website',
    width: 150,
    filter: 'agTextColumnFilter',
    cellRenderer: (params: any) => (
      <a href={`https://${params.value}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
        {params.value}
      </a>
    ),
  },
  {
    field: 'company.name',
    headerName: 'Company',
    width: 240,
    filter: 'agTextColumnFilter',
  },
];