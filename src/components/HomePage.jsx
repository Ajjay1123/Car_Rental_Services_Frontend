import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import { BRAND_FULL } from "../brand";
import { formatCurrency } from "../utils";

const scenicImages = [
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80"
];

const experiencePoints = [
  {
    title: "Signup included",
    text: "New visitors can now create a customer account directly from the auth screen and start using the platform immediately."
  },
  {
    title: "Encrypted passwords",
    text: "Passwords are stored in encrypted BCrypt format on the backend while keeping the existing session-based login flow."
  },
  {
    title: "Admin fleet control",
    text: "Admin can now add, edit, and delete car records from the frontend dashboard without touching the database manually."
  }
];

export default function HomePage({ user, cars, api, fadeUp, staggerParent }) {
  const [query, setQuery] = useState("");

  const filteredCars = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return cars;
    }
    return cars.filter((car) =>
      [car.name, car.brand, car.category, car.location, car.fuelType, car.transmission]
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [cars, query]);

  const featured = cars.slice(0, 3);

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUp}>
      <Navbar user={user} title="Find the right car for every trip" api={api} />

      <section className="hero">
        <motion.div variants={fadeUp}>
          <p className="eyebrow">Drive Beyond Ordinary</p>
          <h1>{BRAND_FULL} combines polished browsing, secure booking, and flexible self-drive experiences.</h1>
          <p className="hero-copy">
            Explore multiple car images, compare specifications, create your account, and book with a user-friendly flow while admin manages the full fleet from the dashboard.
          </p>
          <div className="hero-actions">
            <a href="#fleet" className="primary-btn">Explore Fleet</a>
            {user.role === "USER" && <Link to="/bookings" className="ghost-btn">See My Trips</Link>}
            {user.role === "ADMIN" && <Link to="/admin" className="ghost-btn">Open Admin Panel</Link>}
          </div>
        </motion.div>
        <motion.div className="hero-panel" variants={fadeUp}>
          <div className="hero-panel-grid">
            <div className="stat-card accent">
              <strong>{cars.length}+</strong>
              <span>Ready-to-rent vehicles</span>
            </div>
            <div className="stat-card">
              <strong>Signup</strong>
              <span>New users can create accounts instantly</span>
            </div>
            <div className="stat-card">
              <strong>Encrypted</strong>
              <span>Passwords are stored securely using BCrypt hashing</span>
            </div>
            <div className="stat-card">
              <strong>Admin Control</strong>
              <span>Fleet can be added, updated, and deleted from the dashboard</span>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="gallery-strip scenic">
        {scenicImages.map((image) => (
          <motion.img key={image} src={image} alt="Luxury travel visual" whileHover={{ scale: 1.02 }} />
        ))}
      </section>

      <section className="section-header">
        <div>
          <p className="eyebrow">Featured Cars</p>
          <h2>Multiple images and polished previews for every vehicle</h2>
        </div>
      </section>

      <motion.section className="featured-grid" variants={staggerParent} initial="hidden" whileInView="visible" viewport={{ once: true }}>
        {featured.map((car) => (
          <motion.article className="featured-card" key={car.id} variants={fadeUp}>
            <img src={car.heroImage} alt={car.name} />
            <div className="featured-copy">
              <div className="card-row">
                <h3>{car.name}</h3>
                <span className="pill">{car.location}</span>
              </div>
              <p>{car.shortDescription}</p>
              <div className="inline-gallery">
                {[car.imageOne, car.imageTwo, car.imageThree].map((image) => (
                  <img key={image} src={image} alt={car.name} />
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </motion.section>

      <section className="section-header" id="fleet">
        <div>
          <p className="eyebrow">Available Fleet</p>
          <h2>Search by brand, city, category, fuel type, or transmission</h2>
        </div>
        <div className="search-box">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search cars, brands, city, category..."
          />
        </div>
      </section>

      <section className="car-grid">
        {filteredCars.map((car, index) => (
          <motion.article
            className="car-card"
            key={car.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.32, delay: index * 0.05 }}
          >
            <img src={car.heroImage} alt={car.name} />
            <div className="car-card-body">
              <div className="card-row">
                <div>
                  <h3>{car.name}</h3>
                  <span className="muted-line">{car.brand}</span>
                </div>
                <span className="pill">{car.category}</span>
              </div>
              <p>{car.shortDescription}</p>
              <div className="spec-row">
                <span>{car.fuelType}</span>
                <span>{car.transmission}</span>
                <span>{car.seats} seats</span>
                <span>{car.location}</span>
              </div>
              <div className="card-row bottom">
                <strong>{formatCurrency(car.pricePerDay)}/day</strong>
                <Link to={`/cars/${car.id}`} className="primary-btn small">View Details</Link>
              </div>
            </div>
          </motion.article>
        ))}
      </section>

      <section className="experience-band">
        {experiencePoints.map((item) => (
          <article className="info-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </section>
    </motion.div>
  );
}
