import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kenya Model United Nations Tracker",
  description: "A modern attendance tracking system for Kenya Model United Nations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="grid-container">
          <aside className="sidebar">
            <div className="mb-8">
              <h2 className="font-semibold text-xl">Kenya Model United Nations Tracker</h2>
              <p className="text-muted text-sm mt-2">Admin Dashboard</p>
            </div>
            
            <nav className="flex flex-col gap-2" style={{ flexDirection: 'column' }}>
              <a href="/" className="nav-item">
                <span>Dashboard</span>
              </a>
              <a href="/members" className="nav-item">
                <span>Members</span>
              </a>
              <a href="/events" className="nav-item">
                <span>Events</span>
              </a>
              <a href="/spreadsheets" className="nav-item">
                <span>Spreadsheets</span>
              </a>
            </nav>
          </aside>
          
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
