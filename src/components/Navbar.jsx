import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandLink } from "../brand";

export default function Navbar({ user, title, api }) {
  const navigate = useNavigate();

  const logout = async () => {
    await api.post("/auth/logout");
    navigate("/login");
    window.location.reload();
  };

  return (
    <header className="topbar">
      <div>
        <BrandLink />
        <div className="topbar-title">{title}</div>
      </div>
      <div className="topbar-meta">
        <span className="meta-pill">Signed in as {user.fullName}</span>
        {user.role === "USER" && <Link to="/bookings" className="ghost-btn">My Bookings</Link>}
        {user.role === "ADMIN" && <Link to="/admin" className="ghost-btn">Admin Dashboard</Link>}
        <button className="primary-btn small" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}
