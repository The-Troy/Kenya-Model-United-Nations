"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { FileSpreadsheet, Download, RefreshCw } from "lucide-react";

type Member = {
  id: string;
  name: string;
  role: string;
  committee: string;
};

type AttendanceRecord = {
  id: string;
  member_id: string;
  status: string;
  remarks: string | null;
  events: { name: string; date: string };
};

export default function SpreadsheetsPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [attendance, setAttendance] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("General Assembly");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    // Fetch members
    const { data: membersData } = await supabase.from("members").select("*").order("name");
    if (membersData) setMembers(membersData);

    // Fetch attendance with event info
    const { data: attendanceData } = await supabase
      .from("attendance")
      .select("*, events(name, date)");
      
    if (attendanceData) {
      const attMap: Record<string, any[]> = {};
      attendanceData.forEach((record) => {
        if (!attMap[record.member_id]) attMap[record.member_id] = [];
        attMap[record.member_id].push(record);
      });
      setAttendance(attMap);
    }
    setLoading(false);
  }

  function exportToCSV(committee: string) {
    const committeeMembers = members.filter(m => m.committee === committee);
    if (committeeMembers.length === 0) {
      alert(`No members found for ${committee}`);
      return;
    }

    // Prepare CSV header
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Role,Total Present,Total Absent,Total Excused,Latest Remarks\n";

    // Prepare rows
    committeeMembers.forEach(member => {
      const records = attendance[member.id] || [];
      const present = records.filter(r => r.status === "Present").length;
      const absent = records.filter(r => r.status === "Absent").length;
      const excused = records.filter(r => r.status === "Excused").length;
      
      // Get most recent remark
      const remarks = records
        .filter(r => r.remarks)
        .map(r => `"${r.events?.name}: ${r.remarks?.replace(/"/g, '""')}"`)
        .join(" | ");

      const row = `"${member.name}","${member.role}",${present},${absent},${excused},${remarks || ""}`;
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${committee.replace(/\s+/g, "_").toLowerCase()}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const filteredMembers = members.filter(m => m.committee === activeTab);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <FileSpreadsheet size={24} className="text-primary" /> Committee Spreadsheets
          </h1>
          <p className="text-muted mt-2 text-sm">View attendance summaries and export data for each committee.</p>
        </div>
        <button className="btn btn-outline" onClick={fetchData} disabled={loading}>
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} /> Refresh Data
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <button 
          className={`btn ${activeTab === 'General Assembly' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('General Assembly')}
        >
          General Assembly
        </button>
        <button 
          className={`btn ${activeTab === 'International Law Commission' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('International Law Commission')}
        >
          International Law Commission
        </button>
      </div>

      <div className="glass-card mb-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-lg">{activeTab} Summary</h3>
          <button className="btn btn-primary" onClick={() => exportToCSV(activeTab)}>
            <Download size={18} /> Export CSV
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Excused</th>
                <th>Latest Remarks</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center text-muted">Loading data...</td></tr>
              ) : filteredMembers.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-muted">No members in this committee.</td></tr>
              ) : (
                filteredMembers.map(member => {
                  const records = attendance[member.id] || [];
                  const present = records.filter(r => r.status === "Present").length;
                  const absent = records.filter(r => r.status === "Absent").length;
                  const excused = records.filter(r => r.status === "Excused").length;
                  const remarks = records.filter(r => r.remarks).map(r => r.remarks).join(", ");
                  
                  return (
                    <tr key={member.id}>
                      <td className="font-semibold">{member.name}</td>
                      <td>
                        <span className={`badge ${member.role === 'Group Leader' ? 'badge-warning' : 'badge-primary'}`}>
                          {member.role}
                        </span>
                      </td>
                      <td className="text-success font-semibold">{present}</td>
                      <td className="text-danger font-semibold">{absent}</td>
                      <td className="text-warning font-semibold">{excused}</td>
                      <td className="text-sm text-muted max-w-xs overflow-hidden text-ellipsis whitespace-nowrap">
                        {remarks || "-"}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
