import React from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logoImmobilaire.jpg";
import { 
  Home, 
  Search, 
  Info, 
  Phone, 
  MapPin, 
  Mail, 
  PhoneCall,
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin,
  Heart
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-dark text-white pt-5 pb-3 mt-auto">
      <div className="container">
        <div className="row">
          {/* Notre Plateforme */}
          <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
            <h5 className="mb-3 fw-bold d-flex align-items-center">
              <img 
                src={logo} 
                alt="Logo ImmoPlus" 
                width="30" 
                height="30" 
                className="me-2 rounded-circle"
              />
              ImmoPlus
            </h5>
            <p className="text-light-emphasis">La solution immobilière la plus complète pour trouver votre logement idéal ou vendre votre propriété en toute confiance.</p>
            <div className="d-flex mt-3">
              <div className="badge bg-primary me-2">Ventes</div>
              <div className="badge bg-success me-2">Locations</div>
              <div className="badge bg-info">Investissements</div>
            </div>
          </div>

          {/* Liens rapides */}
          <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
            <h5 className="mb-3 fw-bold">Explorer</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/" className="text-white text-decoration-none d-flex align-items-center">
                  <Home size={16} className="me-2" />
                  Accueil
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/annonces" className="text-white text-decoration-none d-flex align-items-center">
                  <Search size={16} className="me-2" />
                  Annonces
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/entreprise" className="text-white text-decoration-none d-flex align-items-center">
                  <Search size={16} className="me-2" />
                  Entreprises
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/about" className="text-white text-decoration-none d-flex align-items-center">
                  <Info size={16} className="me-2" />
                  À propos
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/contact" className="text-white text-decoration-none d-flex align-items-center">
                  <Phone size={16} className="me-2" />
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
            <h5 className="mb-3 fw-bold">Nous contacter</h5>
            <ul className="list-unstyled">
              <li className="mb-2 d-flex align-items-center">
                <MapPin size={16} className="me-2 text-primary" />
                <span>123 Avenue de l'Immobilier, Paris</span>
              </li>
              <li className="mb-2 d-flex align-items-center">
                <PhoneCall size={16} className="me-2 text-primary" />
                <span>+33 1 23 45 67 89</span>
              </li>
              <li className="mb-2 d-flex align-items-center">
                <Mail size={16} className="me-2 text-primary" />
                <span>contact@immoplus.fr</span>
              </li>
            </ul>
            
            <div className="mt-4">
              <h6 className="fw-bold">Horaires d'ouverture</h6>
              <p className="mb-1 text-light-emphasis small">Lun-Ven: 9h-18h</p>
              <p className="mb-0 text-light-emphasis small">Sam: 10h-16h</p>
            </div>
          </div>

          {/* Newsletter et réseaux sociaux */}
          <div className="col-lg-3 col-md-6">
            <h5 className="mb-3 fw-bold">Restez informé</h5>
            <p className="text-light-emphasis">Inscrivez-vous à notre newsletter pour recevoir les dernières annonces.</p>
            
            <div className="input-group mb-3">
              <input 
                type="email" 
                className="form-control" 
                placeholder="Votre email" 
                aria-label="Votre email" 
              />
              <button className="btn btn-primary" type="button">
                S'inscrire
              </button>
            </div>
            
            <h6 className="mt-4 fw-bold">Suivez-nous</h6>
            <div className="d-flex gap-3 mt-3">
              <a href="#" className="text-white fs-5" aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-white fs-5" aria-label="Twitter">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-white fs-5" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-white fs-5" aria-label="LinkedIn">
                <Linkedin size={20} />
              </a>
            </div>
          </div>
        </div>

        <hr className="my-4" />

        <div className="row align-items-center">
          <div className="col-md-6 text-center text-md-start">
            <p className="mb-0">
              &copy; 2023 ImmoPlus. Tous droits réservés. 
              <a href="#" className="text-white text-decoration-none ms-2">Mentions légales</a> 
              <a href="#" className="text-white text-decoration-none ms-2">Politique de confidentialité</a>
            </p>
          </div>
          <div className="col-md-6 text-center text-md-end">
            <p className="mb-0 d-flex align-items-center justify-content-center justify-content-md-end">
              Fait avec <Heart size={16} className="text-danger mx-1" /> pour votre projet immobilier
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;