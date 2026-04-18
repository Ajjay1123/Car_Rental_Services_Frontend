import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import { fileUrl, formatCurrency, formatDate } from "../utils";

const emptyCarForm = {
  name: "",
  brand: "",
  category: "",
  transmission: "Automatic",
  fuelType: "Petrol",
  seats: 5,
  pricePerDay: "",
  location: "",
  rating: 4.5,
  shortDescription: "",
  description: "",
  features: "",
  heroImage: "",
  imageOne: "",
  imageTwo: "",
  imageThree: "",
  available: true
};

function normalizeCarForm(form) {
  return {
    ...form,
    seats: Number(form.seats),
    pricePerDay: Number(form.pricePerDay),
    rating: Number(form.rating),
    available: Boolean(form.available)
  };
}

export default function AdminPage({ user, cars, refreshCars, api, fadeUp }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [carForm, setCarForm] = useState(emptyCarForm);
  const [editingCarId, setEditingCarId] = useState(null);
  const [carMessage, setCarMessage] = useState("");
  const [carError, setCarError] = useState("");
  const [savingCar, setSavingCar] = useState(false);

  useEffect(() => {
    api.get("/admin/dashboard")
      .then((res) => setRecords(res.data))
      .finally(() => setLoading(false));
  }, [api]);

  const filteredRecords = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return records;
    }
    return records.filter((record) =>
      [record.customerName, record.username, record.carName, record.carBrand, record.contactNumber, record.email]
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [query, records]);

  const totals = useMemo(() => {
    const revenue = filteredRecords.reduce((sum, record) => sum + Number(record.totalAmount || 0), 0);
    return {
      bookings: filteredRecords.length,
      customers: new Set(filteredRecords.map((record) => record.username)).size,
      revenue
    };
  }, [filteredRecords]);

  const startEdit = (car) => {
    setEditingCarId(car.id);
    setCarMessage("");
    setCarError("");
    setCarForm({
      name: car.name,
      brand: car.brand,
      category: car.category,
      transmission: car.transmission,
      fuelType: car.fuelType,
      seats: car.seats,
      pricePerDay: car.pricePerDay,
      location: car.location,
      rating: car.rating,
      shortDescription: car.shortDescription,
      description: car.description,
      features: car.features,
      heroImage: car.heroImage,
      imageOne: car.imageOne,
      imageTwo: car.imageTwo,
      imageThree: car.imageThree,
      available: Boolean(car.available)
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetCarEditor = () => {
    setEditingCarId(null);
    setCarForm(emptyCarForm);
    setCarMessage("");
    setCarError("");
  };

  const saveCar = async (event) => {
    event.preventDefault();
    setSavingCar(true);
    setCarMessage("");
    setCarError("");
    try {
      const payload = normalizeCarForm(carForm);
      if (editingCarId) {
        await api.put(`/admin/cars/${editingCarId}`, payload);
      } else {
        await api.post("/admin/cars", payload);
      }
      await refreshCars();
      resetCarEditor();
      setCarMessage(editingCarId ? "Car details updated successfully." : "New car added successfully.");
    } catch (err) {
      setCarError(err.response?.data?.message || "Unable to save car details right now.");
    } finally {
      setSavingCar(false);
    }
  };

  const deleteCar = async (carId) => {
    setCarMessage("");
    setCarError("");
    try {
      await api.delete(`/admin/cars/${carId}`);
      await refreshCars();
      if (editingCarId === carId) {
        resetCarEditor();
      }
      setCarMessage("Car deleted successfully.");
    } catch (err) {
      setCarError(err.response?.data?.message || "Unable to delete this car.");
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUp}>
      <Navbar user={user} title="Admin dashboard for bookings, customers, and fleet control" api={api} />
      <section className="content-wrap">
        <div className="section-header compact">
          <div>
            <p className="eyebrow">Admin Overview</p>
            <h2>Review bookings and manage the full car catalog from one place</h2>
          </div>
          <Link className="ghost-btn" to="/home">Back to Home</Link>
        </div>

        <div className="admin-stats">
          <div className="stat-card accent">
            <strong>{totals.bookings}</strong>
            <span>Visible bookings</span>
          </div>
          <div className="stat-card">
            <strong>{totals.customers}</strong>
            <span>Unique customers</span>
          </div>
          <div className="stat-card">
            <strong>{cars.length}</strong>
            <span>Cars in fleet</span>
          </div>
          <div className="stat-card">
            <strong>{formatCurrency(totals.revenue)}</strong>
            <span>Visible booking value</span>
          </div>
        </div>

        <section className="admin-layout">
          <form className="booking-panel car-editor" onSubmit={saveCar}>
            <div className="card-row">
              <div>
                <p className="eyebrow">Fleet Manager</p>
                <h3>{editingCarId ? "Edit car details" : "Add a new car"}</h3>
              </div>
              {editingCarId && <button type="button" className="ghost-btn small" onClick={resetCarEditor}>Cancel Edit</button>}
            </div>

            <div className="form-grid two-col">
              <label className="field"><span>Car name</span><input value={carForm.name} onChange={(event) => setCarForm({ ...carForm, name: event.target.value })} required /></label>
              <label className="field"><span>Brand</span><input value={carForm.brand} onChange={(event) => setCarForm({ ...carForm, brand: event.target.value })} required /></label>
              <label className="field"><span>Category</span><input value={carForm.category} onChange={(event) => setCarForm({ ...carForm, category: event.target.value })} required /></label>
              <label className="field">
                <span>Transmission</span>
                <select value={carForm.transmission} onChange={(event) => setCarForm({ ...carForm, transmission: event.target.value })}>
                  <option>Automatic</option>
                  <option>Manual</option>
                </select>
              </label>
              <label className="field">
                <span>Fuel type</span>
                <select value={carForm.fuelType} onChange={(event) => setCarForm({ ...carForm, fuelType: event.target.value })}>
                  <option>Petrol</option>
                  <option>Diesel</option>
                  <option>Electric</option>
                  <option>Hybrid</option>
                </select>
              </label>
              <label className="field"><span>Seats</span><input type="number" min="2" value={carForm.seats} onChange={(event) => setCarForm({ ...carForm, seats: event.target.value })} required /></label>
              <label className="field"><span>Price per day</span><input type="number" min="1" step="0.01" value={carForm.pricePerDay} onChange={(event) => setCarForm({ ...carForm, pricePerDay: event.target.value })} required /></label>
              <label className="field"><span>Location</span><input value={carForm.location} onChange={(event) => setCarForm({ ...carForm, location: event.target.value })} required /></label>
              <label className="field"><span>Rating</span><input type="number" min="0" max="5" step="0.1" value={carForm.rating} onChange={(event) => setCarForm({ ...carForm, rating: event.target.value })} required /></label>
              <label className="field field-check">
                <span>Available for booking</span>
                <input type="checkbox" checked={carForm.available} onChange={(event) => setCarForm({ ...carForm, available: event.target.checked })} />
              </label>
              <label className="field field-span"><span>Short description</span><textarea value={carForm.shortDescription} onChange={(event) => setCarForm({ ...carForm, shortDescription: event.target.value })} required /></label>
              <label className="field field-span"><span>Full description</span><textarea value={carForm.description} onChange={(event) => setCarForm({ ...carForm, description: event.target.value })} required /></label>
              <label className="field field-span"><span>Features</span><input value={carForm.features} onChange={(event) => setCarForm({ ...carForm, features: event.target.value })} placeholder="Feature 1,Feature 2,Feature 3" required /></label>
              <label className="field"><span>Hero image URL</span><input value={carForm.heroImage} onChange={(event) => setCarForm({ ...carForm, heroImage: event.target.value })} required /></label>
              <label className="field"><span>Image one URL</span><input value={carForm.imageOne} onChange={(event) => setCarForm({ ...carForm, imageOne: event.target.value })} required /></label>
              <label className="field"><span>Image two URL</span><input value={carForm.imageTwo} onChange={(event) => setCarForm({ ...carForm, imageTwo: event.target.value })} required /></label>
              <label className="field"><span>Image three URL</span><input value={carForm.imageThree} onChange={(event) => setCarForm({ ...carForm, imageThree: event.target.value })} required /></label>
            </div>

            {carMessage && <div className="success-box">{carMessage}</div>}
            {carError && <div className="error-box">{carError}</div>}
            <button className="primary-btn" disabled={savingCar}>{savingCar ? "Saving..." : editingCarId ? "Update Car" : "Add Car"}</button>
          </form>

          <div className="fleet-list-panel">
            <div className="card-row">
              <div>
                <p className="eyebrow">Fleet Inventory</p>
                <h3>Manage listed cars</h3>
              </div>
            </div>
            <div className="dashboard-grid compact-grid">
              {cars.map((car) => (
                <article className="dashboard-card fleet-card" key={car.id}>
                  <img src={car.heroImage} alt={car.name} className="fleet-thumb" />
                  <div className="card-row">
                    <h3>{car.name}</h3>
                    <span className="pill">{car.available ? "Available" : "Hidden"}</span>
                  </div>
                  <p className="muted-copy">{car.brand} . {car.location}</p>
                  <div className="detail-list">
                    <span>{car.category}</span>
                    <span>{car.transmission}</span>
                    <span>{formatCurrency(car.pricePerDay)}/day</span>
                  </div>
                  <div className="card-actions">
                    <button type="button" className="ghost-btn small" onClick={() => startEdit(car)}>Edit</button>
                    <button type="button" className="danger-btn small" onClick={() => deleteCar(car.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <div className="search-box admin-search">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by customer, username, car, email, contact..." />
        </div>

        {loading ? (
          <div className="status-card">Loading dashboard records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="status-card">
            <h3>No matching bookings found</h3>
            <p>Bookings will appear here after customers complete the reservation form.</p>
          </div>
        ) : (
          <>
            <div className="dashboard-grid admin-grid">
              {filteredRecords.map((record) => (
                <article className="dashboard-card" key={record.id}>
                  <div className="card-row">
                    <h3>{record.customerName}</h3>
                    <span className="pill">{record.status}</span>
                  </div>
                  <p className="muted-copy">{record.username}</p>
                  <div className="detail-list">
                    <span>Car: {record.carBrand} {record.carName}</span>
                    <span>Dates: {formatDate(record.pickupDate)} to {formatDate(record.returnDate)}</span>
                    <span>Route: {record.pickupLocation} to {record.dropoffLocation}</span>
                    <span>Contact: {record.contactNumber}</span>
                    <span>Email: {record.email}</span>
                    <span>Address: {record.address}</span>
                    <span>Aadhar: {record.aadharNumber}</span>
                    <span>PAN: {record.panNumber}</span>
                    <span>Licence: {record.licenseNumber}</span>
                    <span>Total: {formatCurrency(record.totalAmount)}</span>
                  </div>
                  <div className="doc-links">
                    <a href={fileUrl(record.aadharDocumentUrl)} target="_blank" rel="noreferrer">Open Aadhar</a>
                    <a href={fileUrl(record.panDocumentUrl)} target="_blank" rel="noreferrer">Open PAN</a>
                    <a href={fileUrl(record.licenseDocumentUrl)} target="_blank" rel="noreferrer">Open Licence</a>
                  </div>
                </article>
              ))}
            </div>

            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Car</th>
                    <th>Travel Dates</th>
                    <th>Contact</th>
                    <th>Identity Details</th>
                    <th>Documents</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => (
                    <tr key={record.id}>
                      <td>{record.customerName}<br />{record.username}</td>
                      <td>{record.carBrand} {record.carName}</td>
                      <td>{formatDate(record.pickupDate)}<br />{formatDate(record.returnDate)}</td>
                      <td>{record.contactNumber}<br />{record.email}</td>
                      <td>{record.aadharNumber}<br />{record.panNumber}<br />{record.licenseNumber}</td>
                      <td>
                        <a href={fileUrl(record.aadharDocumentUrl)} target="_blank" rel="noreferrer">Aadhar</a><br />
                        <a href={fileUrl(record.panDocumentUrl)} target="_blank" rel="noreferrer">PAN</a><br />
                        <a href={fileUrl(record.licenseDocumentUrl)} target="_blank" rel="noreferrer">Licence</a>
                      </td>
                      <td>{formatCurrency(record.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </motion.div>
  );
}
