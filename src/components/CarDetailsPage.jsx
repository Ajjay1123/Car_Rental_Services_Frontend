import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link, Navigate, useParams } from "react-router-dom";
import Navbar from "./Navbar";
import { formatCurrency } from "../utils";

function AdminHint() {
  return (
    <div className="booking-panel">
      <h3>Admin view</h3>
      <p>You are signed in as admin, so booking submission is disabled here. Open the dashboard to inspect customer bookings and manage the full fleet.</p>
      <Link to="/admin" className="primary-btn">Open Dashboard</Link>
    </div>
  );
}

function DocumentField({ label, numberPlaceholder, numberValue, onNumberChange, file, onFileChange, className = "" }) {
  return (
    <div className={`upload-stack ${className}`.trim()}>
      <label className="field">
        <span>{label}</span>
        <input
          placeholder={numberPlaceholder}
          value={numberValue}
          onChange={(event) => onNumberChange(event.target.value)}
          required
        />
      </label>
      <label className="file-field">
        <span>Upload document</span>
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(event) => onFileChange(event.target.files?.[0] || null)}
          required
        />
      </label>
      <div className="file-name">{file ? file.name : "No file selected yet"}</div>
    </div>
  );
}

function BookingForm({ car, api }) {
  const initialState = {
    pickupDate: "",
    returnDate: "",
    pickupLocation: car.location,
    dropoffLocation: car.location,
    contactNumber: "",
    email: "",
    address: "",
    aadharNumber: "",
    panNumber: "",
    licenseNumber: "",
    aadharDocument: null,
    panDocument: null,
    licenseDocument: null
  };

  const [form, setForm] = useState(initialState);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const estimatedDays = useMemo(() => {
    if (!form.pickupDate || !form.returnDate) {
      return 1;
    }
    const difference = Math.ceil((new Date(form.returnDate) - new Date(form.pickupDate)) / (1000 * 60 * 60 * 24));
    return difference > 0 ? difference : 1;
  }, [form.pickupDate, form.returnDate]);

  const total = estimatedDays * Number(car.pricePerDay);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setSuccess("");
    setError("");
    const payload = new FormData();
    Object.entries({ ...form, carId: car.id }).forEach(([key, value]) => {
      payload.append(key, value);
    });
    try {
      await api.post("/bookings", payload, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      setSuccess("Booking created successfully. Admin can now review your complete profile and uploaded documents.");
      setForm({
        ...initialState,
        pickupLocation: car.location,
        dropoffLocation: car.location
      });
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed. Please review the form and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="booking-panel" onSubmit={submit} id="booking-form">
      <p className="eyebrow">Secure Booking Form</p>
      <h3>Reserve this car</h3>
      <div className="form-grid two-col">
        <label className="field">
          <span>Pickup date</span>
          <input type="date" value={form.pickupDate} onChange={(event) => setForm({ ...form, pickupDate: event.target.value })} required />
        </label>
        <label className="field">
          <span>Return date</span>
          <input type="date" value={form.returnDate} onChange={(event) => setForm({ ...form, returnDate: event.target.value })} required />
        </label>
        <label className="field">
          <span>Pickup location</span>
          <input value={form.pickupLocation} onChange={(event) => setForm({ ...form, pickupLocation: event.target.value })} required />
        </label>
        <label className="field">
          <span>Dropoff location</span>
          <input value={form.dropoffLocation} onChange={(event) => setForm({ ...form, dropoffLocation: event.target.value })} required />
        </label>
        <label className="field">
          <span>Contact number</span>
          <input value={form.contactNumber} onChange={(event) => setForm({ ...form, contactNumber: event.target.value.replace(/\D/g, "").slice(0, 10) })} required />
        </label>
        <label className="field">
          <span>Email address</span>
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        </label>
        <label className="field field-span">
          <span>Full address</span>
          <textarea value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} required />
        </label>
        <DocumentField
          label="Aadhar details"
          numberPlaceholder="12 digit Aadhar number"
          numberValue={form.aadharNumber}
          onNumberChange={(value) => setForm({ ...form, aadharNumber: value.replace(/\D/g, "").slice(0, 12) })}
          file={form.aadharDocument}
          onFileChange={(file) => setForm({ ...form, aadharDocument: file })}
        />
        <DocumentField
          label="PAN details"
          numberPlaceholder="ABCDE1234F"
          numberValue={form.panNumber}
          onNumberChange={(value) => setForm({ ...form, panNumber: value.toUpperCase().slice(0, 10) })}
          file={form.panDocument}
          onFileChange={(file) => setForm({ ...form, panDocument: file })}
        />
        <DocumentField
          label="Driving licence"
          numberPlaceholder="Enter licence number"
          numberValue={form.licenseNumber}
          onNumberChange={(value) => setForm({ ...form, licenseNumber: value.toUpperCase() })}
          file={form.licenseDocument}
          onFileChange={(file) => setForm({ ...form, licenseDocument: file })}
          className="field-span"
        />
      </div>
      <div className="booking-summary">
        <div>
          <span className="summary-label">Estimated duration</span>
          <strong>{estimatedDays} day(s)</strong>
        </div>
        <div>
          <span className="summary-label">Estimated total</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
      </div>
      {success && <div className="success-box">{success}</div>}
      {error && <div className="error-box">{error}</div>}
      <button className="primary-btn" disabled={submitting}>{submitting ? "Submitting booking..." : "Confirm Booking"}</button>
    </form>
  );
}

export default function CarDetailsPage({ user, cars, api, fadeUp }) {
  const { id } = useParams();
  const car = cars.find((item) => String(item.id) === id);

  if (!car) {
    return <Navigate to="/home" replace />;
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUp}>
      <Navbar user={user} title={`Car details for ${car.name}`} api={api} />

      <section className="details-hero">
        <div className="details-copy">
          <p className="eyebrow">{car.brand} . {car.location}</p>
          <h1>{car.name}</h1>
          <p className="hero-copy">{car.description}</p>
          <div className="spec-row detail-specs">
            <span>{car.fuelType}</span>
            <span>{car.transmission}</span>
            <span>{car.seats} seats</span>
            <span>{car.category}</span>
            <span>Rating {car.rating}</span>
          </div>
          <div className="hero-actions">
            {user.role === "USER" ? <a href="#booking-form" className="primary-btn">Book This Car</a> : <Link to="/admin" className="primary-btn">Open Dashboard</Link>}
            <Link to="/home" className="ghost-btn">Back to Fleet</Link>
          </div>
        </div>
        <img src={car.heroImage} alt={car.name} className="hero-image-large" />
      </section>

      <section className="image-mosaic">
        {[car.heroImage, car.imageOne, car.imageTwo, car.imageThree].map((image) => (
          <motion.img key={image} src={image} alt={car.name} whileHover={{ scale: 1.02 }} />
        ))}
      </section>

      <section className="detail-layout">
        <div className="features-panel">
          <h3>Rental Highlights</h3>
          <div className="feature-list">
            {car.features.split(",").map((feature) => (
              <span key={feature} className="feature-chip">{feature}</span>
            ))}
          </div>
          <div className="price-box">
            <span>Rental price</span>
            <strong>{formatCurrency(car.pricePerDay)} per day</strong>
          </div>
          <div className="tips-box">
            <h4>What admin can see after booking</h4>
            <p>Customer name, contact details, travel dates, uploaded Aadhar, PAN, driving licence, and booking total.</p>
          </div>
        </div>
        {user.role === "USER" ? <BookingForm car={car} api={api} /> : <AdminHint />}
      </section>
    </motion.div>
  );
}
