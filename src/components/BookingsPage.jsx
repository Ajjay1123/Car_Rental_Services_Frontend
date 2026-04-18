import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import { formatCurrency, formatDate } from "../utils";

export default function BookingsPage({ user, api, fadeUp }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/bookings/my")
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  }, [api]);

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUp}>
      <Navbar user={user} title="Your bookings and trip history" api={api} />
      <section className="content-wrap">
        <div className="section-header compact">
          <div>
            <p className="eyebrow">My Trips</p>
            <h2>Track each confirmed rental in one place</h2>
          </div>
          <Link className="ghost-btn" to="/home">Back to Home</Link>
        </div>
        {loading ? (
          <div className="status-card">Loading your bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="status-card">
            <h3>No bookings yet</h3>
            <p>Browse the fleet and reserve a car to see your booking details here.</p>
          </div>
        ) : (
          <div className="dashboard-grid">
            {bookings.map((booking) => (
              <article className="dashboard-card" key={booking.id}>
                <div className="card-row">
                  <h3>{booking.carBrand} {booking.carName}</h3>
                  <span className="pill">{booking.status}</span>
                </div>
                <p className="muted-copy">
                  {formatDate(booking.pickupDate)} to {formatDate(booking.returnDate)}
                </p>
                <p>{booking.pickupLocation} to {booking.dropoffLocation}</p>
                <div className="detail-list">
                  <span>Contact: {booking.contactNumber}</span>
                  <span>Email: {booking.email}</span>
                  <span>Total: {formatCurrency(booking.totalAmount)}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}
