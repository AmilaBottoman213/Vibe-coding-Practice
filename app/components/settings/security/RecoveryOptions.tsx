"use client";

import { Mail, Smartphone, FileText, PlusCircle, Edit, Trash2 } from "lucide-react";

const recoveryOptionsData = {
  recoveryEmail: {
    address: "recovery@example.com",
    verified: true,
  },
  backupEmail: null,
  phoneNumber: {
    number: "+1 ***-***-1234",
    verified: true,
  },
};

export function RecoveryOptions() {
  return (
    <div className="glass-card rounded-3xl border border-white/10 text-slate-100 shadow-2xl text-left mb-6 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-white/10">
        <h2 className="text-sm font-black text-white uppercase tracking-wider">Recovery Options</h2>
        <p className="mt-1 text-xs text-gray-400">
          Manage backup parameters to access your look database if locked out.
        </p>
      </div>

      <div className="divide-y divide-white/5 select-none">
        {/* Recovery Email */}
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="p-2.5 rounded-xl border border-white/5 bg-slate-900/40 text-cyan-400">
                <Mail size={18} />
              </div>
              <div>
                <p className="font-bold text-xs text-white">Recovery Email</p>
                {recoveryOptionsData.recoveryEmail ? (
                  <p className="text-[10.5px] text-gray-500 mt-1 font-mono">{recoveryOptionsData.recoveryEmail.address}</p>
                ) : (
                  <p className="text-xs text-gray-500 mt-1">Not added</p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
               {recoveryOptionsData.recoveryEmail ? (
                 <>
                    <button className="p-2 text-gray-500 hover:text-white rounded-lg hover:bg-white/5"><Edit size={15}/></button>
                    <button className="p-2 text-red-400 hover:text-red-300 rounded-lg hover:bg-white/5"><Trash2 size={15}/></button>
                 </>
               ) : (
                <button className="flex items-center text-xs font-black text-cyan-400 hover:text-cyan-300">
                    <PlusCircle size={14} className="mr-1"/> Add
                </button>
               )}
            </div>
          </div>
        </div>

        {/* Phone Number */}
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="p-2.5 rounded-xl border border-white/5 bg-slate-900/40 text-cyan-400">
                <Smartphone size={18} />
              </div>
              <div>
                <p className="font-bold text-xs text-white">Recovery Phone</p>
                 {recoveryOptionsData.phoneNumber ? (
                    <p className="text-[10.5px] text-gray-500 mt-1 font-mono">{recoveryOptionsData.phoneNumber.number}</p>
                ) : (
                    <p className="text-xs text-gray-500 mt-1">Not added</p>
                )}
              </div>
            </div>
             <div className="flex items-center space-x-2">
                 {recoveryOptionsData.phoneNumber ? (
                     <>
                        <button className="p-2 text-gray-500 hover:text-white rounded-lg hover:bg-white/5"><Edit size={15}/></button>
                        <button className="p-2 text-red-400 hover:text-red-300 rounded-lg hover:bg-white/5"><Trash2 size={15}/></button>
                     </>
                 ) : (
                    <button className="flex items-center text-xs font-black text-cyan-400 hover:text-cyan-300">
                        <PlusCircle size={14} className="mr-1"/> Add
                    </button>
                 )}
            </div>
          </div>
        </div>

         {/* Recovery Codes */}
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="p-2.5 rounded-xl border border-white/5 bg-slate-900/40 text-cyan-400">
                <FileText size={18} />
              </div>
              <div>
                <p className="font-bold text-xs text-white">Backup Recovery Codes</p>
                <p className="text-[10.5px] text-gray-500 mt-1 leading-normal max-w-sm">Save one-time codes to sign in if authenticator app triggers fail.</p>
              </div>
            </div>
            <button className="text-xs font-black text-cyan-400 hover:text-cyan-300 hover:underline">
                View & Regenerate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
