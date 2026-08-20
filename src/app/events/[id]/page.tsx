"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Check, X, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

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
};

export default function EventAttendancePage() {
  const params = useParams();
  const eventId = params.id as string;

  const [event, setEvent] = useState<{ name: string; date: string } | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceRecord>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (eventId) {
      fetchData();
    }
  }, [eventId]);

  async function fetchData() {
    setLoading(true);
    
    // Fetch Event details
    const { data: eventData } = await supabase.from("events").select("*").eq("id", eventId).single();
    if (eventData) setEvent(eventData);

    // Fetch all members
    const { data: membersData } = await supabase.from("members").select("*").order("name");
    if (membersData) setMembers(membersData);

    // Fetch existing attendance for this event
    const { data: attendanceData } = await supabase.from("attendance").select("*").eq("event_id", eventId);
    if (attendanceData) {
      const attendanceMap: Record<string, AttendanceRecord> = {};
      attendanceData.forEach((record) => {
        attendanceMap[record.member_id] = record;
      });
      setAttendance(attendanceMap);
    }
    
    setLoading(false);
  }

  async function markAttendance(memberId: string, status: string) {
    const existingRecord = attendance[memberId];
    
    if (existingRecord) {
      // Update
      const { data, error } = await supabase
        .from("attendance")
        .update({ status })
        .eq("id", existingRecord.id)
        .select()
        .single();
        
      if (!error && data) {
        setAttendance({ ...attendance, [memberId]: data });
      }
    } else {
      // Insert
      const { data, error } = await supabase
        .from("attendance")
        .insert([{ event_id: eventId, member_id: memberId, status }])
        .select()
        .single();
        
      if (!error && data) {
        setAttendance({ ...attendance, [memberId]: data });
      }
    }
  }

  async function updateRemarks(memberId: string, remarks: string) {
    const existingRecord = attendance[memberId];
    if (!existingRecord) {
      alert("Please mark attendance status first before adding remarks.");
      return;
    }

    const { data, error } = await supabase
      .from("attendance")
      .update({ remarks })
      .eq("id", existingRecord.id)
      .select()
      .single();
      
    if (!error && data) {
      setAttendance({ ...attendance, [memberId]: data });
    }
  }

  if (loading) return <div className="text-center mt-12 text-muted">Loading attendance data...</div>;

  return (
    <div>
      <div className="mb-8">
        <Link href="/events" className="text-muted hover:text-foreground flex items-center gap-2 mb-4 text-sm w-fit transition-colors">
          <ArrowLeft size={16} /> Back to Events
        </Link>
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          {event?.name || "Event"} - Attendance
        </h1>
        <p className="text-muted mt-2 text-sm">
          {event?.date ? new Date(event.date).toLocaleDateString() : ""}
        </p>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Member Name</th>
              <th>Role</th>
              <th>Committee</th>
              <th>Status</th>
              <th>Remarks / Accountability</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr><td colSpan={5} className="text-center text-muted">No members found.</td></tr>
            ) : (
              members.map((member) => {
                const record = attendance[member.id];
                const status = record?.status;

                return (
                  <tr key={member.id}>
                    <td className="font-semibold">{member.name}</td>
                    <td>
                      <span className={`badge ${member.role === 'Group Leader' ? 'badge-warning' : 'badge-primary'}`}>
                        {member.role}
                      </span>
                    </td>
                    <td>{member.committee}</td>
                    <td>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => markAttendance(member.id, 'Present')}
                          className={`btn ${status === 'Present' ? 'btn-primary' : 'btn-outline'}`}
                          style={{ padding: '0.25rem 0.5rem', minWidth: '40px' }}
                          title="Present"
                        >
                          <Check size={16} />
                        </button>
                        <button 
                          onClick={() => markAttendance(member.id, 'Absent')}
                          className={`btn ${status === 'Absent' ? 'btn-danger' : 'btn-outline'}`}
                          style={{ padding: '0.25rem 0.5rem', minWidth: '40px' }}
                          title="Absent"
                        >
                          <X size={16} />
                        </button>
                        <button 
                          onClick={() => markAttendance(member.id, 'Excused')}
                          className={`btn ${status === 'Excused' ? 'btn-outline' : 'btn-outline'}`}
                          style={{ padding: '0.25rem 0.5rem', minWidth: '40px', background: status === 'Excused' ? 'rgba(245, 158, 11, 0.2)' : '', borderColor: status === 'Excused' ? 'var(--warning)' : '' }}
                          title="Excused"
                        >
                          <AlertCircle size={16} className={status === 'Excused' ? 'text-warning' : ''} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <input 
                        type="text" 
                        className="input" 
                        placeholder={member.role === 'Group Leader' ? "Accountability notes..." : "Optional remarks..."}
                        defaultValue={record?.remarks || ""}
                        onBlur={(e) => updateRemarks(member.id, e.target.value)}
                        style={{ padding: '0.35rem 0.75rem' }}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
