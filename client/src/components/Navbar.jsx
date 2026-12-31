
import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

const links = [
  { id: "home", label: "Home" },
  { id: "about", label: "About Us" },
  { id: "courses", label: "Courses" },
  { id: "contact", label: "Contact" },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const location = useLocation();
  const navigate = useNavigate();

  const getSectionTarget = (id) => {
    const section = document.getElementById(id);
    if (!section) return null;

    if (id === "courses") {
      return section.querySelector(".courses-header");
    }

    if (id === "about") {
      return section.querySelector(".about-banner");
    }

    if (id === "contact") {
      return section.querySelector(".contact-header");
    }

    return section;
  };

  const scrollToSection = useCallback((id) => {
    const target = getSectionTarget(id);
    if (!target) return;

    const targetTop =
      target.getBoundingClientRect().top + window.scrollY;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: "smooth",
    });

    setActiveSection(id);
  }, []);

  useEffect(() => {
    setOpen(false);

    if (location.pathname === "/" && location.hash) {
      const sectionId = location.hash.replace("#", "");

      const timer = setTimeout(() => {
        scrollToSection(sectionId);
      }, 350);

      return () => clearTimeout(timer);
    }

    if (location.pathname === "/") {
      setActiveSection("home");
    }
  }, [location.pathname, location.hash, scrollToSection]);

  useEffect(() => {
    if (location.pathname !== "/") return;

    const handleScroll = () => {
      let currentSection = "home";

      links.forEach((link) => {
        const target = getSectionTarget(link.id);

        if (
          target &&
          target.getBoundingClientRect().top <= 100
        ) {
          currentSection = link.id;
        }
      });

      setActiveSection(currentSection);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [location.pathname]);

  const handleSectionClick = (event, id) => {
    event.preventDefault();
    setOpen(false);

    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      return;
    }

    window.history.replaceState(null, "", `/#${id}`);
    scrollToSection(id);
  };

  return (
    <nav className="navbar">
      <Link
        to="/#home"
        className="logo"
        onClick={(event) => handleSectionClick(event, "home")}
      >
        <img
          src="/images/LOGO1-150x150.webq.jpg"
          alt="NF Skills Logo"
        />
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
          <li key={link.id}>
            <a
              href={`/#${link.id}`}
              className={
                activeSection === link.id ? "active" : ""
              }
              onClick={(event) =>
                handleSectionClick(event, link.id)
              }
            >
              {link.label}
            </a>
          </li>
        ))}

        <li>
          <Link
            to="/login"
            className="login-btn"
            onClick={() => setOpen(false)}
          >
            Login
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;
