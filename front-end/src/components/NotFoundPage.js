import { Home, Search, ArrowRight } from "lucide-react";
import Navbar from "./NavBar";
import Footer from "./Footer";
import { Link } from 'react-router-dom';
import './../App.css';

const NotFoundPage = () => {
  return (
    <>
      <Navbar />
      
      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6 text-center">
            
            {/* Illustration ou image */}
            <div className="mb-4">
              <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex p-4 mb-3">
                <svg 
                  width="80" 
                  height="80" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="1.5" 
                  className="text-primary"
                >
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
            </div>
            
            {/* Code d'erreur */}
            <h1 className="display-1 fw-bold text-primary mb-3">404</h1>
            
            {/* Titre */}
            <h2 className="h3 mb-3">Page non trouvée</h2>
            
            {/* Message d'erreur */}
            <p className="text-muted mb-4">
              Désolé, nous n'avons pas trouvé la page que vous recherchez. 
              Elle a peut-être été déplacée ou supprimée.
            </p>
            
            {/* Actions */}
            <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mb-5">
              <Link to="/" className="btn btn-primary d-inline-flex align-items-center">
                <Home size={18} className="me-2" />
                Retour à l'accueil
              </Link>
              
              <Link to="/annonces" className="btn btn-outline-primary d-inline-flex align-items-center">
                <Search size={18} className="me-2" />
                Explorer les annonces
              </Link>
            </div>
            
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  );
};

export default NotFoundPage;