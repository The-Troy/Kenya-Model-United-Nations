"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Calendar, Plus, Trash2, ArrowRight } from "lucide-react";
import Link from "next/link";

type Event = {
  id: string;
  name: string;
  date: string;
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEvent, setNewEvent] = useState({ name: "", date: "" });

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    setLoading(true);
    const { data, error } = await supabase.from("events").select("*").order("date", { ascending: false });
    if (error) {
      console.error("Error fetching events:", error);
    } else {
      setEvents(data || []);
    }
    setLoading(false);
  }

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!newEvent.name || !newEvent.date) return;
    
    const { data, error } = await supabase.from("events").insert([newEvent]).select();
    if (error) {
      alert("Error adding event: " + error.message);
    } else if (data) {
      setEvents([data[0], ...events]);
      setNewEvent({ name: "", date: "" });
      setShowAddForm(false);
    }
  }

  async function deleteEvent(id: string) {
    if (!confirm("Are you sure you want to delete this event? All attendance records for this event will also be deleted.")) return;
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) {
      alert("Error deleting event: " + error.message);
    } else {
      setEvents(events.filter((ev) => ev.id !== id));
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <Calendar size={24} className="text-primary" /> Events & Meetings
          </h1>
          <p className="text-muted mt-2 text-sm">Manage meetings and click on them to track attendance.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
          <Plus size={18} /> {showAddForm ? "Cancel" : "Add Event"}
        </button>
      </div>

      {showAddForm && (
        <div className="glass-card mb-8">
          <h3 className="font-semibold mb-4">Create New Event</h3>
          <form onSubmit={addEvent} className="grid-container responsive-form" style={{ gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
            <div>
              <label className="text-sm text-muted mb-2 block">Event Name</label>
              <input 
                type="text" 
                className="input" 
                placeholder="e.g. Opening Ceremony" 
                value={newEvent.name} 
                onChange={(e) => setNewEvent({...newEvent, name: e.target.value})}
                required 
              />
            </div>
            <div>
              <label className="text-sm text-muted mb-2 block">Date</label>
              <input 
                type="date" 
                className="input" 
                value={newEvent.date}
                onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                required
              />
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
              <th>Event Name</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3} className="text-center text-muted">Loading events...</td></tr>
            ) : events.length === 0 ? (
              <tr><td colSpan={3} className="text-center text-muted">No events found. Add one above.</td></tr>
            ) : (
              events.map((event) => (
                <tr key={event.id}>
                  <td className="font-semibold">{event.name}</td>
                  <td>{new Date(event.date).toLocaleDateString()}</td>
                  <td>
                    <div className="flex items-center gap-4">
                      <Link href={`/events/${event.id}`} className="btn btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>
                        Track Attendance <ArrowRight size={14} />
                      </Link>
                      <button onClick={() => deleteEvent(event.id)} className="text-danger" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                        <Trash2 size={18} />
                      </button>
                    </div>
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
