import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Home, 
  Search, 
  FileText, 
  User, 
  LogOut, 
  LogIn, 
  UserPlus,
  Info,
  Phone,
  Menu,
  X,
  Heart,
  Star,
  ChevronDown,
  ChevronUp,
  Building2,
  LayoutDashboard,
  Briefcase,
  Calculator
} from "lucide-react";
import './../App.css';
import logo from "../assets/logoImmobilaire.jpg";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
      } catch (error) {
        console.error("Erreur lors du parsing de l'utilisateur :", error);
        sessionStorage.removeItem("user");
      }
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('authTimestamp');
    setIsLoggedIn(false);
    setUser(null);
    navigate("/");
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const isActiveLink = (path) => {
    return location.pathname === path ? "active" : "";
  };

  const isActiveUserLink = () => {
    const userPaths = ["/demandes", "/favoris", "/conversations", "/suivres"];
    return userPaths.includes(location.pathname) ? "active" : "";
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  // Vérifier si l'utilisateur a le rôle d'admin ou d'entrepreneur
  const isAdmin = user?.roles?.includes("admin");
  const isClient = user?.roles?.includes("client");
  const isEntrepreneur = user?.roles?.includes("entrepreneur");

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center fw-bold" to="/" onClick={closeMenu}>
            <img
              src={logo}
              alt="Logo Immobilier"
              width="45"
              height="45"
              className="me-2 rounded-circle border border-3 border-white"
            />
            <span className="d-none d-md-inline">ImmoPlus</span>
          </Link>

          <button
            className="navbar-toggler border-0"
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle navigation"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`}>
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <Link 
                  className={`nav-link d-flex align-items-center ${isActiveLink("/")}`} 
                  to="/"
                  onClick={closeMenu}
                >
                  <Home size={18} className="me-1" />
                  Accueil
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link d-flex align-items-center ${isActiveLink("/annonces")}`} 
                  to="/annonces"
                  onClick={closeMenu}
                >
                  <Search size={18} className="me-1" />
                  Annonces
                </Link>
              </li>
              
              <li className="nav-item">
                <Link 
                  className={`nav-link d-flex align-items-center ${isActiveLink("/entreprise")}`} 
                  to="/entreprise"
                  onClick={closeMenu}
                >
                  <Building2 size={18} className="me-1" />
                  Entreprises
                </Link>
              </li>
              
              <li className="nav-item">
                <Link 
                  className={`nav-link d-flex align-items-center ${isActiveLink("/about")}`} 
                  to="/about"
                  onClick={closeMenu}
                >
                  <Info size={18} className="me-1" />
                  À propos
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link d-flex align-items-center ${isActiveLink("/contact")}`} 
                  to="/contact"
                  onClick={closeMenu}
                >
                  <Phone size={18} className="me-1" />
                  Contact
                </Link>
              </li>
              {isClient && (
              <li className="nav-item dropdown">
                <button
                  className={`nav-link dropdown-toggle d-flex align-items-center ${isActiveUserLink()}`}
                  onClick={toggleUserMenu}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    cursor: 'pointer',
                    color: 'rgba(255, 255, 255, 0.75)'
                  }}
                >
                  <User size={18} className="me-1" />
                  Mon espace
                  {isUserMenuOpen ? (
                    <ChevronUp size={16} className="ms-1" />
                  ) : (
                    <ChevronDown size={16} className="ms-1" />
                  )}
                </button>
                <div className={`dropdown-menu ${isUserMenuOpen ? 'show' : ''}`}>
                  <Link 
                    className={`dropdown-item d-flex align-items-center ${isActiveLink("/demandes")}`} 
                    to="/demandes"
                    onClick={closeMenu}
                  >
                    <FileText size={16} className="me-2" />
                    Mes demandes
                  </Link>
                  <Link 
                    className={`dropdown-item d-flex align-items-center ${isActiveLink("/favoris")}`} 
                    to="/favoris"
                    onClick={closeMenu}
                  >
                    <Heart size={16} className="me-2" />
                    Mes favoris
                  </Link>
                  <Link 
                    className={`dropdown-item d-flex align-items-center ${isActiveLink("/suivres")}`} 
                    to="/suivres"
                    onClick={closeMenu}
                  >
                    <Star size={16} className="me-2" />
                    Suivres
                  </Link>
                  <Link 
                    className={`dropdown-item d-flex align-items-center ${isActiveLink("/contrats")}`} 
                    to="/contrats"
                    onClick={closeMenu}
                  >
                    <Star size={16} className="me-2" />
                    Contrats
                  </Link>
                </div>
              </li>)}
            </ul>

            <div className="d-flex align-items-center">
              {isLoggedIn ? (
                <div className="dropdown">
                  <button
                    className="btn btn-outline-light dropdown-toggle d-flex align-items-center"
                    type="button"
                    id="userDropdown"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <User size={18} className="me-1" />
                    {user?.prenom || "Mon compte"}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
                    <li>
                      <span className="dropdown-item-text text-muted small">
                        Connecté en tant que <strong>{user?.email}</strong>
                      </span>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    
                    {/* LIEN DASHBOARD POUR ADMIN */}
                    {isAdmin && (
                      <li>
                        <Link className="dropdown-item d-flex align-items-center" to="/dashboard" onClick={closeMenu}>
                          <LayoutDashboard size={16} className="me-2" />
                          Dashboard Admin
                        </Link>
                      </li>
                    )}
                    
                    {/* LIEN GESTION D'ENTREPRISE POUR ENTREPRENEUR */}
                    {isEntrepreneur && (
                      <>
                      <li>
                        <Link className="dropdown-item d-flex align-items-center" to="/entreprise-manager" onClick={closeMenu}>
                          <Briefcase size={16} className="me-2" />
                          Gérer mon entreprise
                        </Link>
                      </li>
                      <li>
                        <Link to="/estimation" className="dropdown-item d-flex align-items-center">
                          <Calculator size={18} className="me-2" />
                          Estimation
                        </Link>
                      </li>
                      </>
                    )}
                    
                    <li>
                      <Link className="dropdown-item d-flex align-items-center" to="/profile" onClick={closeMenu}>
                        <User size={16} className="me-2" />
                        Mon profil
                      </Link>
                    </li>
                    <li>
                      <button className="dropdown-item d-flex align-items-center" onClick={handleLogout}>
                        <LogOut size={16} className="me-2" />
                        Déconnexion
                      </button>
                    </li>
                  </ul>
                </div>
              ) : (
                <div className="d-flex gap-2">
                  <Link 
                    to="/login" 
                    className="btn btn-outline-light d-flex align-items-center"
                    onClick={closeMenu}
                  >
                    <LogIn size={18} className="me-1" />
                    Connexion
                  </Link>
                  <Link 
                    to="/register" 
                    className="btn btn-light d-flex align-items-center"
                    onClick={closeMenu}
                  >
                    <UserPlus size={18} className="me-1" />
                    Inscription
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Overlay pour mobile quand le menu est ouvert */}
      {isMenuOpen && (
        <div 
          className="mobile-menu-overlay"
          onClick={closeMenu}
        ></div>
      )}
    </>
  );
};

export default Navbar;