"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Users, Plus, Trash2 } from "lucide-react";

type Member = {
  id: string;
  name: string;
  role: string;
  committee: string;
};

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", role: "Member", committee: "General Assembly" });

  useEffect(() => {
    fetchMembers();
  }, []);

  async function fetchMembers() {
    setLoading(true);
    const { data, error } = await supabase.from("members").select("*").order("created_at", { ascending: false });
    if (error) {
      console.error("Error fetching members:", error);
    } else {
      setMembers(data || []);
    }
    setLoading(false);
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!newMember.name) return;
    
    const { data, error } = await supabase.from("members").insert([newMember]).select();
    if (error) {
      alert("Error adding member: " + error.message);
    } else if (data) {
      setMembers([data[0], ...members]);
      setNewMember({ name: "", role: "Member", committee: "General Assembly" });
      setShowAddForm(false);
    }
  }

  async function deleteMember(id: string) {
    if (!confirm("Are you sure you want to delete this member?")) return;
    const { error } = await supabase.from("members").delete().eq("id", id);
    if (error) {
      alert("Error deleting member: " + error.message);
    } else {
      setMembers(members.filter((m) => m.id !== id));
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <Users size={24} className="text-primary" /> Members Directory
          </h1>
          <p className="text-muted mt-2 text-sm">Manage all Kenya Model United Nations participants and their roles.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
          <Plus size={18} /> {showAddForm ? "Cancel" : "Add Member"}
        </button>
      </div>

      {showAddForm && (
        <div className="glass-card mb-8">
          <h3 className="font-semibold mb-4">Add New Member</h3>
          <form onSubmit={addMember} className="grid-container responsive-form" style={{ gridTemplateColumns: '1fr 1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
            <div>
              <label className="text-sm text-muted mb-2 block">Full Name</label>
              <input 
                type="text" 
                className="input" 
                placeholder="John Doe" 
                value={newMember.name} 
                onChange={(e) => setNewMember({...newMember, name: e.target.value})}
                required 
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-2 block">Role</label>
              <select 
                className="input" 
                value={newMember.role}
                onChange={(e) => setNewMember({...newMember, role: e.target.value})}
              >
                <option value="Member">Member</option>
                <option value="Group Leader">Group Leader</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted mb-2 block">Committee</label>
              <select 
                className="input"
                value={newMember.committee}
                onChange={(e) => setNewMember({...newMember, committee: e.target.value})}
              >
                <option value="General Assembly">General Assembly</option>
                <option value="International Law Commission">International Law Commission</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.55rem 1rem' }}>
              Save
            </button>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Committee</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="text-center text-muted">Loading members...</td></tr>
            ) : members.length === 0 ? (
              <tr><td colSpan={4} className="text-center text-muted">No members found. Add one above.</td></tr>
            ) : (
              members.map((member) => (
                <tr key={member.id}>
                  <td className="font-semibold">{member.name}</td>
                  <td>
                    <span className={`badge ${member.role === 'Group Leader' ? 'badge-warning' : 'badge-primary'}`}>
                      {member.role}
                    </span>
                  </td>
                  <td>{member.committee}</td>
                  <td>
                    <button onClick={() => deleteMember(member.id)} className="text-danger" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
