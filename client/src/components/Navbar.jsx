import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "./Navbar.css";

const links = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu when the page changes
  useEffect(() => setOpen(false), [pathname]);

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <img src="/images/LOGO1-150x150.webq.jpg" alt="NF Skills Logo" />
      </Link>

      <button
        type="button"
        className="menu-btn"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? "✕" : "☰"}
      </button>

      <ul className={open ? "nav-links open" : "nav-links"}>
        {links.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end={link.to === "/"}>
              {link.label}
            </NavLink>
          </li>
        ))}
        <li>
          <Link to="/login" className="login-btn">Login</Link>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;