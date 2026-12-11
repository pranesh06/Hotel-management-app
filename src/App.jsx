import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, BedDouble, CalendarDays, Users, Settings, Search,
  Plus, Bell, Menu, X, ArrowUpRight, ArrowDownRight, MoreHorizontal,
  CheckCircle2, Clock3, XCircle, IndianRupee, TrendingUp, DoorOpen,
  Pencil, Trash2, ChevronDown, Hotel, LogOut, Filter
} from "lucide-react";

const initialRooms = [
  { id: 101, name: "Deluxe King", type: "Deluxe", price: 4200, capacity: 2, status: "Available" },
  { id: 102, name: "Ocean Suite", type: "Suite", price: 8500, capacity: 3, status: "Occupied" },
  { id: 103, name: "Classic Twin", type: "Standard", price: 2800, capacity: 2, status: "Available" },
  { id: 104, name: "Family Room", type: "Family", price: 6200, capacity: 4, status: "Maintenance" },
  { id: 105, name: "Garden Deluxe", type: "Deluxe", price: 4600, capacity: 2, status: "Occupied" },
  { id: 106, name: "Executive Suite", type: "Suite", price: 9200, capacity: 3, status: "Available" },
  { id: 107, name: "Classic Queen", type: "Standard", price: 3000, capacity: 2, status: "Occupied" },
  { id: 108, name: "Family Garden", type: "Family", price: 6500, capacity: 4, status: "Available" }
];
const today = new Date().toISOString().slice(0, 10);
const dateOffset = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
const initialBookings = [
  { id: "BK-2048", guest: "Aarav Mehta", email: "aarav@example.com", roomId: 102, checkIn: today, checkOut: dateOffset(2), guests: 2, amount: 17000, status: "Checked in", payment: "Paid" },
  { id: "BK-2047", guest: "Diya Sharma", email: "diya@example.com", roomId: 105, checkIn: today, checkOut: dateOffset(1), guests: 2, amount: 9200, status: "Checked in", payment: "Paid" },
  { id: "BK-2046", guest: "Kabir Rao", email: "kabir@example.com", roomId: 101, checkIn: dateOffset(1), checkOut: dateOffset(3), guests: 2, amount: 8400, status: "Confirmed", payment: "Pending" },
  { id: "BK-2045", guest: "Ananya Iyer", email: "ananya@example.com", roomId: 103, checkIn: dateOffset(2), checkOut: dateOffset(4), guests: 1, amount: 5600, status: "Confirmed", payment: "Paid" },
  { id: "BK-2044", guest: "Rohan Das", email: "rohan@example.com", roomId: 107, checkIn: dateOffset(-2), checkOut: dateOffset(-1), guests: 2, amount: 3000, status: "Checked out", payment: "Paid" }
];
const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const prettyDate = (value) => value ? new Date(value + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

function Status({ value }) {
  const cls = value.toLowerCase().replaceAll(" ", "-");
  return <span className={`status ${cls}`}><i />{value}</span>;
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={onClose}>
    <section className="modal" onMouseDown={e => e.stopPropagation()}>
      <div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>
      {children}
    </section>
  </div>;
}

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [rooms, setRooms] = useState(() => readStore("staypilot-rooms", initialRooms));
  const [bookings, setBookings] = useState(() => readStore("staypilot-bookings", initialBookings));
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => localStorage.setItem("staypilot-rooms", JSON.stringify(rooms)), [rooms]);
  useEffect(() => localStorage.setItem("staypilot-bookings", JSON.stringify(bookings)), [bookings]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(t);
  }, [notice]);

  const occupied = rooms.filter(r => r.status === "Occupied").length;
  const available = rooms.filter(r => r.status === "Available").length;
  const revenue = bookings.filter(b => b.payment === "Paid" && b.status !== "Cancelled").reduce((s, b) => s + Number(b.amount), 0);
  const filteredBookings = useMemo(() => bookings.filter(b =>
    [b.id, b.guest, b.email, String(b.roomId), b.status].join(" ").toLowerCase().includes(query.toLowerCase())
  ), [bookings, query]);
  const filteredRooms = useMemo(() => rooms.filter(r =>
    [r.name, r.type, String(r.id), r.status].join(" ").toLowerCase().includes(query.toLowerCase())
  ), [rooms, query]);

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Bookings", icon: CalendarDays },
    { name: "Rooms", icon: BedDouble },
    { name: "Guests", icon: Users }
  ];

  function saveBooking(data) {
    if (data.id) {
      setBookings(old => old.map(b => b.id === data.id ? { ...data, amount: Number(data.amount), roomId: Number(data.roomId), guests: Number(data.guests) } : b));
      setNotice("Booking updated successfully");
    } else {
      const id = "BK-" + Math.floor(2050 + Math.random() * 7000);
      setBookings(old => [{ ...data, id, amount: Number(data.amount), roomId: Number(data.roomId), guests: Number(data.guests) }, ...old]);
      setNotice("New booking created");
    }
    setModal(null);
  }
  function saveRoom(data) {
    if (data.id) {
      setRooms(old => old.map(r => r.id === Number(data.id) ? { ...data, id: Number(data.id), price: Number(data.price), capacity: Number(data.capacity) } : r));
      setNotice("Room updated successfully");
    } else {
      const id = Math.max(100, ...rooms.map(r => Number(r.id))) + 1;
      setRooms(old => [...old, { ...data, id, price: Number(data.price), capacity: Number(data.capacity) }]);
      setNotice("Room added successfully");
    }
    setModal(null);
  }
  function removeRoom(id) {
    if (bookings.some(b => b.roomId === id && b.status !== "Cancelled")) {
      setNotice("This room has a booking. Cancel or complete it first.");
      return;
    }
    if (confirm("Delete this room?")) {
      setRooms(old => old.filter(r => r.id !== id));
      setNotice("Room deleted");
    }
  }
  function updateBooking(id, patch) {
    setBookings(old => old.map(b => b.id === id ? { ...b, ...patch } : b));
    setNotice("Booking status updated");
  }
  function changePage(name) { setPage(name); setQuery(""); setMobileNav(false); }

  const pageTitle = page === "Guests" ? "Guests" : page;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Hotel size={22}/></div><div><b>staypilot</b><small>HOTEL OPERATIONS</small></div><button className="mobile-close icon-btn" onClick={() => setMobileNav(false)}><X/></button></div>
      <div className="property"><div className="property-icon">H</div><div><b>The Grand Haven</b><small>Hyderabad, India</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{navItems.map(item => <button key={item.name} className={`nav-item ${page === item.name ? "active" : ""}`} onClick={() => changePage(item.name)}><item.icon size={18}/>{item.name}{item.name === "Bookings" && <span className="nav-count">{bookings.filter(b => b.status === "Confirmed").length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon">✦</div><b>Need a hand?</b><p>Manage your hotel operations with ease.</p><button onClick={() => setNotice("Help centre is coming soon")}>Visit help centre <ArrowUpRight size={14}/></button></div><button className="nav-item settings" onClick={() => setNotice("Settings are coming soon")}><Settings size={18}/>Settings</button><div className="profile"><div className="avatar">AD</div><div><b>Admin User</b><small>Hotel Administrator</small></div><MoreHorizontal size={19}/></div></div>
    </aside>
    {mobileNav && <div className="mobile-scrim" onClick={() => setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="mobile-menu icon-btn" onClick={() => setMobileNav(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{pageTitle}</b></div></div><div className="top-actions"><div className="today-pill"><span className="live-dot"/> System online</div><button className="icon-btn notification" onClick={() => setNotice("You are all caught up")}><Bell size={19}/><i/></button><div className="top-avatar">AD</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">THE GRAND HAVEN <span>•</span> HOTEL MANAGEMENT</div><h1>{page === "Dashboard" ? "Good morning, Admin" : page}</h1><p>{page === "Dashboard" ? "Here’s what’s happening at your property today." : page === "Bookings" ? "Track reservations and manage guest stays." : page === "Rooms" ? "Manage room inventory, rates and availability." : "A list of guests who have booked a stay."}</p></div><div className="heading-actions">{page === "Bookings" && <button className="primary-btn" onClick={() => setModal({ type: "booking" })}><Plus size={17}/> New booking</button>}{page === "Rooms" && <button className="primary-btn" onClick={() => setModal({ type: "room" })}><Plus size={17}/> Add room</button>}{page === "Dashboard" && <button className="primary-btn" onClick={() => setModal({ type: "booking" })}><Plus size={17}/> New booking</button>}</div></div>

        {page === "Dashboard" && <>
          <div className="stats-grid">
            <Stat icon={BedDouble} label="Total rooms" value={rooms.length} note={`${available} available now`} trend="up"/>
            <Stat icon={DoorOpen} label="Occupied rooms" value={occupied} note={`${rooms.length ? Math.round(occupied / rooms.length * 100) : 0}% occupancy rate`} trend="up"/>
            <Stat icon={CalendarDays} label="Total bookings" value={bookings.filter(b => b.status !== "Cancelled").length} note={`${bookings.filter(b => b.status === "Confirmed").length} upcoming reservations`} trend="up"/>
            <Stat icon={IndianRupee} label="Collected revenue" value={money(revenue)} note="From paid bookings" trend="up"/>
          </div>
          <div className="dashboard-grid">
            <section className="panel recent-panel"><div className="panel-head"><div><h2>Recent bookings</h2><p>Your latest guest reservations</p></div><button className="text-btn" onClick={() => changePage("Bookings")}>View all <ArrowUpRight size={15}/></button></div><BookingTable bookings={bookings.slice(0, 5)} rooms={rooms} compact onStatus={updateBooking}/></section>
            <section className="panel occupancy-panel"><div className="panel-head"><div><h2>Room availability</h2><p>Live room status overview</p></div><button className="icon-btn" onClick={() => changePage("Rooms")}><ArrowUpRight size={17}/></button></div><div className="occupancy-number">{rooms.length ? Math.round(occupied / rooms.length * 100) : 0}<small>%</small></div><p className="muted">Current occupancy</p><div className="progress"><span style={{ width: `${rooms.length ? occupied / rooms.length * 100 : 0}%` }}/></div><div className="legend"><span><i className="green-dot"/> Available <b>{available}</b></span><span><i className="blue-dot"/> Occupied <b>{occupied}</b></span><span><i className="orange-dot"/> Maintenance <b>{rooms.filter(r => r.status === "Maintenance").length}</b></span></div><div className="mini-note"><TrendingUp size={16}/><span>Keep room statuses updated for accurate availability.</span></div></section>
          </div>
          <section className="panel room-preview"><div className="panel-head"><div><h2>Room overview</h2><p>Quick look at your room inventory</p></div><button className="text-btn" onClick={() => changePage("Rooms")}>Manage rooms <ArrowUpRight size={15}/></button></div><div className="room-cards">{rooms.slice(0, 4).map(room => <RoomCard key={room.id} room={room}/>)}</div></section>
        </>}

        {page === "Bookings" && <section className="panel full-panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search guest, booking ID or room..."/></div><div className="toolbar-right"><span className="result-count">{filteredBookings.length} bookings</span><button className="filter-btn" onClick={() => setQuery("")}><Filter size={15}/> Clear search</button></div></div><BookingTable bookings={filteredBookings} rooms={rooms} onStatus={updateBooking} onEdit={b => setModal({ type: "booking", data: b })} onDelete={b => { if(confirm("Delete this booking?")) { setBookings(old => old.filter(x => x.id !== b.id)); setNotice("Booking deleted"); } }}/></section>}

        {page === "Rooms" && <section className="panel full-panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search room name, type or number..."/></div><div className="toolbar-right"><span className="result-count">{filteredRooms.length} rooms</span><button className="filter-btn" onClick={() => setQuery("")}><Filter size={15}/> Clear search</button></div></div><div className="room-grid">{filteredRooms.map(room => <div className="room-manage-card" key={room.id}><div className="room-art"><BedDouble size={30}/><span>ROOM {room.id}</span><div className="room-menu"><button className="icon-btn" onClick={() => setModal({ type: "room", data: room })}><Pencil size={15}/></button><button className="icon-btn danger-icon" onClick={() => removeRoom(room.id)}><Trash2 size={15}/></button></div></div><div className="room-info"><div className="room-name-row"><h3>{room.name}</h3><Status value={room.status}/></div><p>{room.type} room <span>•</span> Up to {room.capacity} guests</p><div className="room-price"><b>{money(room.price)}</b><small> / night</small></div></div></div>)}</div></section>}

        {page === "Guests" && <section className="panel full-panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search guest name or email..."/></div><span className="result-count">{new Set(bookings.map(b => b.email)).size} guests</span></div><div className="guest-list">{[...new Map(bookings.map(b => [b.email, b])).values()].filter(b => `${b.guest} ${b.email}`.toLowerCase().includes(query.toLowerCase())).map(b => <div className="guest-row" key={b.email}><div className="guest-avatar">{b.guest.split(" ").map(x => x[0]).join("").slice(0,2)}</div><div className="guest-details"><b>{b.guest}</b><small>{b.email}</small></div><div className="guest-bookings">{bookings.filter(x => x.email === b.email).length} booking(s)</div><div className="guest-last">Latest stay <b>{prettyDate(b.checkIn)}</b></div></div>)}</div></section>}
        <footer>© 2026 StayPilot <span>•</span> Hotel operations made simple</footer>
      </div>
    </main>
    {modal?.type === "booking" && <BookingForm data={modal.data} rooms={rooms} onClose={() => setModal(null)} onSave={saveBooking}/>}
    {modal?.type === "room" && <RoomForm data={modal.data} onClose={() => setModal(null)} onSave={saveRoom}/>}
    {notice && <div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
  </div>;
}

function Stat({ icon: Icon, label, value, note, trend }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={19}/></div></div><div className="stat-value">{value}</div><div className="stat-note"><span className="trend"><ArrowUpRight size={13}/></span>{note}</div></div>;
}

function BookingTable({ bookings, rooms, compact = false, onStatus, onEdit, onDelete }) {
  const [menu, setMenu] = useState("");
  if (!bookings.length) return <div className="empty-state"><CalendarDays size={30}/><b>No bookings found</b><span>Try another search or create a new booking.</span></div>;
  return <div className="table-wrap"><table><thead><tr><th>BOOKING ID</th><th>GUEST</th><th>ROOM</th><th>CHECK IN / OUT</th><th>AMOUNT</th><th>STATUS</th>{!compact && <th>PAYMENT</th>}{!compact && <th></th>}</tr></thead><tbody>{bookings.map(b => <tr key={b.id}><td><b className="booking-id">{b.id}</b></td><td><div className="table-guest"><div className="tiny-avatar">{b.guest.split(" ").map(x=>x[0]).join("").slice(0,2)}</div><div><b>{b.guest}</b><small>{b.email}</small></div></div></td><td><span className="room-tag">Room {b.roomId}</span></td><td><div className="date-cell">{prettyDate(b.checkIn)}<small>to {prettyDate(b.checkOut)}</small></div></td><td><b>{money(b.amount)}</b></td><td><Status value={b.status}/></td>{!compact && <td><Status value={b.payment}/></td>}{!compact && <td><div className="action-wrap"><button className="icon-btn" onClick={() => setMenu(menu === b.id ? "" : b.id)}><MoreHorizontal size={18}/></button>{menu === b.id && <div className="action-menu"><button onClick={() => { onEdit?.(b); setMenu(""); }}><Pencil size={14}/> Edit booking</button><button onClick={() => { onStatus?.(b.id, { status: b.status === "Checked in" ? "Checked out" : "Checked in" }); setMenu(""); }}><CheckCircle2 size={14}/> {b.status === "Checked in" ? "Check out" : "Check in"}</button><button onClick={() => { onStatus?.(b.id, { payment: b.payment === "Paid" ? "Pending" : "Paid" }); setMenu(""); }}><IndianRupee size={14}/> Toggle payment</button><button className="delete-action" onClick={() => { onDelete?.(b); setMenu(""); }}><Trash2 size={14}/> Delete</button></div>}</div></td>}</tr>)}</tbody></table></div>;
}

function RoomCard({ room }) {
  return <div className="room-preview-card"><div className="room-preview-icon"><BedDouble size={21}/></div><div><b>{room.name}</b><small>Room {room.id} · {room.type}</small></div><Status value={room.status}/></div>;
}

function BookingForm({ data, rooms, onClose, onSave }) {
  const [form, setForm] = useState(data || { guest: "", email: "", roomId: rooms.find(r => r.status === "Available")?.id || rooms[0]?.id || "", checkIn: today, checkOut: dateOffset(1), guests: 1, amount: rooms.find(r => r.status === "Available")?.price || 0, status: "Confirmed", payment: "Pending" });
  const set = (key, value) => setForm(old => ({ ...old, [key]: value }));
  function submit(e) {
    e.preventDefault();
    if (form.checkOut <= form.checkIn) return alert("Check-out date must be after check-in date.");
    if (!form.guest.trim() || !form.email.trim()) return alert("Please enter guest name and email.");
    onSave(form);
  }
  return <Modal title={data ? "Edit booking" : "Create new booking"} onClose={onClose}><form className="form" onSubmit={submit}>
    <label>Guest name<input required value={form.guest} onChange={e=>set("guest",e.target.value)} placeholder="Enter full name"/></label>
    <label>Email address<input required type="email" value={form.email} onChange={e=>set("email",e.target.value)} placeholder="guest@email.com"/></label>
    <div className="form-row"><label>Room<select required value={form.roomId} onChange={e=>{set("roomId",e.target.value); const room=rooms.find(r=>r.id===Number(e.target.value)); if(room) set("amount",room.price);}}>{rooms.map(r=><option key={r.id} value={r.id}>Room {r.id} – {r.name}</option>)}</select></label><label>Guests<input required type="number" min="1" max="10" value={form.guests} onChange={e=>set("guests",e.target.value)}/></label></div>
    <div className="form-row"><label>Check-in<input required type="date" value={form.checkIn} onChange={e=>set("checkIn",e.target.value)}/></label><label>Check-out<input required type="date" value={form.checkOut} onChange={e=>set("checkOut",e.target.value)}/></label></div>
    <div className="form-row"><label>Total amount (₹)<input required type="number" min="0" value={form.amount} onChange={e=>set("amount",e.target.value)}/></label><label>Payment<select value={form.payment} onChange={e=>set("payment",e.target.value)}><option>Pending</option><option>Paid</option></select></label></div>
    <label>Booking status<select value={form.status} onChange={e=>set("status",e.target.value)}><option>Confirmed</option><option>Checked in</option><option>Checked out</option><option>Cancelled</option></select></label>
    <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" type="submit">{data ? "Save changes" : "Create booking"}</button></div>
  </form></Modal>;
}

function RoomForm({ data, onClose, onSave }) {
  const [form, setForm] = useState(data || { name: "", type: "Deluxe", price: 4000, capacity: 2, status: "Available" });
  const set = (key, value) => setForm(old => ({ ...old, [key]: value }));
  return <Modal title={data ? "Edit room" : "Add a room"} onClose={onClose}><form className="form" onSubmit={e=>{e.preventDefault();onSave(form);}}>
    <label>Room name<input required value={form.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Deluxe King"/></label>
    <div className="form-row"><label>Room type<select value={form.type} onChange={e=>set("type",e.target.value)}><option>Standard</option><option>Deluxe</option><option>Suite</option><option>Family</option></select></label><label>Capacity<input required type="number" min="1" max="12" value={form.capacity} onChange={e=>set("capacity",e.target.value)}/></label></div>
    <div className="form-row"><label>Price per night (₹)<input required type="number" min="0" value={form.price} onChange={e=>set("price",e.target.value)}/></label><label>Status<select value={form.status} onChange={e=>set("status",e.target.value)}><option>Available</option><option>Occupied</option><option>Maintenance</option></select></label></div>
    <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" type="submit">{data ? "Save changes" : "Add room"}</button></div>
  </form></Modal>;
}

// DevOps test change

// Testing Vercel automatic deployment