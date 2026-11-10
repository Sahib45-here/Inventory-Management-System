import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { UserRole } from '../../types/inventory';
import { formatDate } from '../../utils/formatters';
import { Users, Shield, ShieldCheck, UserCheck, Ban, CheckCircle, Lock, AlertCircle } from 'lucide-react';

export const UserManagementView: React.FC = () => {
  const { users, currentUser, updateUserRole, toggleUserActive } = useInventory();

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              User Access & Role-Based Permissions
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Role-Based Access Control (RBAC): Administrator and Staff permissions.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
          <Shield className="w-4 h-4 text-purple-600" />
          <span>Active Role: <strong className="uppercase">{currentUser.role}</strong></span>
        </div>
      </div>

      {!isAdmin && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-900">
          <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold">Staff Access Restriction</h4>
            <p className="mt-0.5">
              You are currently logged in as <strong>{currentUser.displayName} (Staff)</strong>. Staff users can review system accounts, but role reassignment and account deactivation are strictly reserved for Administrators.
            </p>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                <th className="py-3 px-4">User Details</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-3">Current Role</th>
                <th className="py-3 px-3 text-center">Account Status</th>
                <th className="py-3 px-4">Created Date</th>
                {isAdmin && <th className="py-3 px-4 text-right">Admin Controls</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => {
                const isCurrent = u.userId === currentUser.userId;

                return (
                  <tr key={u.userId} className={`hover:bg-slate-50/80 transition-colors ${!u.active ? 'opacity-60 bg-slate-50/50' : ''}`}>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{u.displayName}</span>
                        {isCurrent && (
                          <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-mono font-semibold">
                            (You)
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">UID: {u.userId}</span>
                    </td>

                    <td className="py-3 px-4 text-slate-600 font-mono">
                      {u.email}
                    </td>

                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-700 border-purple-200'
                          : 'bg-blue-100 text-blue-700 border-blue-200'
                      }`}>
                        {u.role === 'admin' ? <ShieldCheck className="w-3 h-3 text-purple-600" /> : <UserCheck className="w-3 h-3 text-blue-600" />}
                        {u.role}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {u.active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-slate-500">
                      {formatDate(u.createdAt)}
                    </td>

                    {isAdmin && (
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Role Select */}
                          <select
                            value={u.role}
                            onChange={e => updateUserRole(u.userId, e.target.value as UserRole)}
                            className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:ring-1 focus:ring-indigo-500 font-semibold"
                          >
                            <option value="admin">Administrator</option>
                            <option value="staff">Staff Member</option>
                          </select>

                          {/* Toggle Active */}
                          {!isCurrent && (
                            <button
                              onClick={() => toggleUserActive(u.userId)}
                              title={u.active ? 'Deactivate user account' : 'Reactivate user account'}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                u.active
                                  ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 border-slate-200'
                                  : 'text-emerald-600 hover:bg-emerald-50 border-emerald-200'
                              }`}
                            >
                              {u.active ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-50/80 p-3.5 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>Role matrix: Administrator has catalog write & user access; Staff restricted to operational logging.</span>
          <span>Access control enforced on both frontend and backend state layers.</span>
        </div>
      </div>
    </div>
  );
};
