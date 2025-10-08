import { ArrowRight, Sparkles } from "lucide-react";
import Navbar from "./NavBar";
import './../App.css';
import 'animate.css';
import React, { useEffect, useState, useRef } from "react";
import axios from 'axios';
import { Link } from 'react-router-dom';
import Footer from "./Footer";

const Accueil = () => {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const storedUser = sessionStorage.getItem("user");

  const userData = storedUser ? JSON.parse(storedUser) : null;

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const annoncesParPage = 3; // 3 annonces par page
  const intervalRef = useRef(null); // Référence pour l'intervalle

  // Calculs de pagination
  const indexOfLastAnnonce = currentPage * annoncesParPage;
  const indexOfFirstAnnonce = indexOfLastAnnonce - annoncesParPage;
  const annoncesCourantes = annonces.slice(indexOfFirstAnnonce, indexOfLastAnnonce);
  const totalPages = Math.ceil(annonces.length / annoncesParPage);

  useEffect(() => {
    const fetchAnnonces = async () => {
      try {
        const response = await axios.get("http://localhost:8000/annonceHead/");
        setAnnonces(response.data);
      } catch (err) {
        setError("Erreur lors du chargement des annonces.");
        console.error("Erreur détaillée:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnnonces();
  }, []);

  // Effet pour l'auto-pagination
  useEffect(() => {
    // Démarrer l'intervalle seulement s'il y a des annonces et plusieurs pages
    if (annonces.length > 0 && totalPages > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentPage((prevPage) => {
          if (prevPage === totalPages) {
            return 1; // Revenir à la première page
          }
          return prevPage + 1; // Page suivante
        });
      }, 5000); // 5 secondes
    }

    // Nettoyer l'intervalle quand le composant est démonté
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [annonces.length, totalPages]);

  return (
    <>
      <Navbar />
      <main className="container py-5">
        {/* Hero Section */}
        <section className="row align-items-center mb-5">
          <div className="col-lg-6 mb-4 mb-lg-0">
            <div className="d-inline-flex align-items-center px-3 py-1 bg-primary text-white rounded-pill mb-3 shadow-sm">
              <Sparkles size={16} className="me-2" />
              <span>Nouveau • Plateforme Immobilière</span>
            </div>
            <h1 className="display-4 fw-bold mb-3">
              Trouvez votre <span className="text-primary">logement idéal</span>
            </h1>
            <p className="text-muted fs-5 mb-4">
              Découvrez les meilleures propriétés à vendre ou à louer. 
              Notre plateforme vous connecte avec les biens immobiliers 
              qui correspondent parfaitement à vos besoins.
            </p>

            <div className="mt-4 d-flex flex-wrap gap-3">
              <Link to="/annonces" className="btn btn-primary btn-lg d-flex align-items-center">
                Explorer les annonces <ArrowRight size={18} className="ms-2" />
              </Link>
              <Link className="btn btn-outline-secondary btn-lg" to="/about">
                En savoir plus
              </Link>
            </div>
          </div>

          {/* Image avec animation */}
          <div className="col-lg-6">
            <div className="position-relative bg-white rounded shadow overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80"
                alt="Maison moderne"
                className="img-fluid rounded animate__animated animate__fadeInUp"
                style={{
                  width: '100%',
                  height: '400px',
                  objectFit: 'cover',
                  animationDuration: '1.5s',
                  animationDelay: '0.5s',
                  animationFillMode: 'both'
                }}
              />
              <div className="position-absolute bottom-0 start-0 end-0 p-3 bg-dark bg-opacity-50 text-white text-center">
                Des propriétés exceptionnelles vous attendent
              </div>
            </div>
          </div>
        </section>

        {/* Statistiques */}
        <section className="row text-center py-5 bg-light rounded-3 mb-5">
          <div className="col-md-3 mb-4 mb-md-0">
            <h2 className="text-primary fw-bold">500+</h2>
            <p className="text-muted">Annonces actives</p>
          </div>
          <div className="col-md-3 mb-4 mb-md-0">
            <h2 className="text-primary fw-bold">120+</h2>
            <p className="text-muted">Agences partenaires</p>
          </div>
          <div className="col-md-3 mb-4 mb-md-0">
            <h2 className="text-primary fw-bold">95%</h2>
            <p className="text-muted">Clients satisfaits</p>
          </div>
          <div className="col-md-3">
            <h2 className="text-primary fw-bold">15+</h2>
            <p className="text-muted">Villes couvertes</p>
          </div>
        </section>

        {/* Liste des annonces */}
        <section className="py-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="mb-0">Annonces récentes</h2>
            <Link to="/annonces" className="btn btn-outline-primary">
              Voir toutes les annonces
            </Link>
          </div>
          
          {loading && (
            <div className="d-flex justify-content-center my-5 py-5">
              <div className="spinner-border text-primary" role="status" style={{width: '3rem', height: '3rem'}}>
                <span className="visually-hidden">Chargement...</span>
              </div>
            </div>
          )}
          
          {error && (
            <div className="alert alert-danger text-center" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
              <button 
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={() => window.location.reload()}
              >
                Réessayer
              </button>
            </div>
          )}
          
          {!loading && !error && annonces.length === 0 && (
            <div className="alert alert-info text-center py-4">
              <i className="bi bi-info-circle-fill me-2"></i>
              Aucune annonce disponible pour le moment.
            </div>
          )}
          
          {!loading && !error && annonces.length > 0 && (
            <>
              <div className="row g-4">
                {annoncesCourantes.map((annonce) => (
                  <div key={annonce.id} className="col-md-6 col-lg-4">
                    <div className="card h-100 shadow-sm border-0 overflow-hidden">
                      {/* Carrousel si plusieurs photos */}
                      {annonce.bien && annonce.bien.photos && annonce.bien.photos.length > 0 ? (
                        <div id={`carousel-${annonce.id}`} className="carousel slide">
                          <div className="carousel-inner">
                            {annonce.bien.photos.map((photo, index) => (
                              <div
                                key={index}
                                className={`carousel-item ${index === 0 ? "active" : ""}`}
                              >
                                <img
                                  src={`http://localhost:8000${photo.url}`}
                                  className="d-block w-100"
                                  alt={photo.legende || "Photo du bien"}
                                  style={{ height: "200px", objectFit: "cover" }}
                                />
                              </div>
                            ))}
                          </div>
                          {/* Contrôles */}
                          {annonce.bien.photos.length > 1 && (
                            <>
                              <button
                                className="carousel-control-prev"
                                type="button"
                                data-bs-target={`#carousel-${annonce.id}`}
                                data-bs-slide="prev"
                              >
                                <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                                <span className="visually-hidden">Précédent</span>
                              </button>
                              <button
                                className="carousel-control-next"
                                type="button"
                                data-bs-target={`#carousel-${annonce.id}`}
                                data-bs-slide="next"
                              >
                                <span className="carousel-control-next-icon" aria-hidden="true"></span>
                                <span className="visually-hidden">Suivant</span>
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <img
                          src="https://via.placeholder.com/300x200?text=Aucune+photo"
                          className="d-block w-100"
                          alt="Photo par défaut"
                          style={{ height: "200px", objectFit: "cover" }}
                        />
                      )}

                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h5 className="card-title text-truncate me-2">{annonce.titre}</h5>
                          <span className="badge bg-primary">{annonce.type_transaction}</span>
                        </div>
                        <p className="card-text text-muted small">{annonce.description.substring(0, 80)}...</p>
                        
                        <div className="property-details mt-3">
                          <div className="d-flex justify-content-between mb-2">
                            <span><i className="bi bi-currency-euro me-1"></i> Prix</span>
                            <strong>{annonce.bien?.prix} €</strong>
                          </div>
                          <div className="d-flex justify-content-between mb-2">
                            <span><i className="bi bi-rulers me-1"></i> Surface</span>
                            <strong>{annonce.bien?.surface} m²</strong>
                          </div>
                          <div className="d-flex justify-content-between mb-2">
                            <span><i className="bi bi-door-open me-1"></i> Pièces</span>
                            <strong>{annonce.bien?.nb_pieces}</strong>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span><i className="bi bi-geo-alt me-1"></i> Ville</span>
                            <strong>{annonce.bien?.adresse?.ville || "Non spécifiée"}</strong>
                          </div>
                        </div>
                      </div>
                      <div className="card-footer bg-transparent border-0 pt-0">
                        <div className="d-grid">
                          <Link to={`/annonce/${annonce.id}`} className="btn btn-primary">
                            Voir détails
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav className="mt-5" aria-label="Navigation des annonces">
                  <ul className="pagination justify-content-center">
                    {/* Bouton précédent */}
                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        aria-label="Page précédente"
                      >
                        <span aria-hidden="true">«</span>
                      </button>
                    </li>

                    {/* Pages dynamiques avec ellipses */}
                    {(() => {
                      const maxVisiblePages = 5;
                      const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

                      const pages = [];

                      // Ajouter une ellipse au début si nécessaire
                      if (startPage > 1) {
                        pages.push(
                          <li key={1} className="page-item">
                            <button className="page-link" onClick={() => setCurrentPage(1)}>
                              1
                            </button>
                          </li>
                        );
                        if (startPage > 2) {
                          pages.push(
                            <li key="start-ellipsis" className="page-item disabled">
                              <span className="page-link">...</span>
                            </li>
                          );
                        }
                      }

                      // Générer les boutons de page
                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(
                          <li key={i} className={`page-item ${currentPage === i ? "active" : ""}`}>
                            <button
                              className="page-link"
                              onClick={() => setCurrentPage(i)}
                              aria-current={currentPage === i ? "page" : undefined}
                            >
                              {i}
                            </button>
                          </li>
                        );
                      }

                      // Ajouter une ellipse à la fin si nécessaire
                      if (endPage < totalPages) {
                        if (endPage < totalPages - 1) {
                          pages.push(
                            <li key="end-ellipsis" className="page-item disabled">
                              <span className="page-link">...</span>
                            </li>
                          );
                        }
                        pages.push(
                          <li key={totalPages} className="page-item">
                            <button className="page-link" onClick={() => setCurrentPage(totalPages)}>
                              {totalPages}
                            </button>
                          </li>
                        );
                      }

                      return pages;
                    })()}

                    {/* Bouton suivant */}
                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        aria-label="Page suivante"
                      >
                        <span aria-hidden="true">»</span>
                      </button>
                    </li>
                  </ul>
                </nav>
              )}
            </>
          )}
        </section>
        {userData ? null :
        <section className="py-5 bg-primary text-white rounded-3 text-center">
            {/* Section CTA */}
            <div className="row justify-content-center">
              <div className="col-lg-8">
                <h2 className="mb-3">Prêt à trouver votre propriété idéale?</h2>
                <p className="mb-4">
                  Inscrivez-vous dès maintenant pour accéder à toutes nos fonctionnalités et sauvegarder vos recherches.
                </p>
                <div className="d-flex justify-content-center flex-wrap gap-3">
                  <Link to="/register" className="btn btn-light btn-lg">
                    Créer un compte
                  </Link>
                  <Link to="/login" className="btn btn-outline-light btn-lg">
                    Se connecter
                  </Link>
                </div>
              </div>
            </div>
          </section>}

      </main>

      <Footer />
    </>
  );
};

export default Accueil;