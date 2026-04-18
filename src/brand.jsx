import React from "react";
import { Link } from "react-router-dom";

export const BRAND_SHORT = "sway_sarthi";
export const BRAND_FULL = "sway_sarthi car Rental and self drive Services";

export function BrandLockup() {
  return (
    <div className="brand-lockup">
      <span className="brand-mark">{BRAND_SHORT}</span>
      <span className="brand-caption">car Rental and self drive Services</span>
    </div>
  );
}

export function BrandLink() {
  return (
    <Link to="/home" className="brand-link">
      <BrandLockup />
    </Link>
  );
}
