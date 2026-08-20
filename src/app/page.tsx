"use client";

import Link from "next/link";
import { Users, Calendar, FileSpreadsheet } from "lucide-react";

export default function Dashboard() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold mb-2">Welcome, Admin</h1>
        <p className="text-muted">Manage Kenya Model United Nations Attendance and generate spreadsheet reports.</p>
      </div>

      <div className="grid-container" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', minHeight: 'auto' }}>
        
        <Link href="/members" className="glass-card hover:border-primary transition-colors block">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-full" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)' }}>
              <Users size={24} />
            </div>
            <h2 className="text-xl font-semibold">Members</h2>
          </div>
          <p className="text-muted text-sm">
            Add and manage all Kenya Model United Nations participants, assign roles (Group Leader, Member) and assign them to committees.
          </p>
        </Link>

        <Link href="/events" className="glass-card hover:border-primary transition-colors block">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-full" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
              <Calendar size={24} />
            </div>
            <h2 className="text-xl font-semibold">Events & Attendance</h2>
          </div>
          <p className="text-muted text-sm">
            Create meetings and sessions. Mark attendance (Present, Absent, Excused) and add accountability remarks.
          </p>
        </Link>

        <Link href="/spreadsheets" className="glass-card hover:border-primary transition-colors block">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-full" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
              <FileSpreadsheet size={24} />
            </div>
            <h2 className="text-xl font-semibold">Spreadsheets</h2>
          </div>
          <p className="text-muted text-sm">
            View separate dashboard tables for General Assembly and International Law Commission. Export to CSV.
          </p>
        </Link>

      </div>
    </div>
  );
}
