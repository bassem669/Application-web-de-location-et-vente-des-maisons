
import { Link } from "react-router";
import Navbar from "../NavBar";
import './../../App.css';
import 'animate.css';
import React, { useEffect, useState } from "react";
import axios from 'axios';

const AnnoncesFiltrees = () => {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const annoncesParPage = 12;

  // Filter state
  const [filters, setFilters] = useState({
    type_transaction: '',
    prix_min: '',
    prix_max: '',
    nb_pieces: '',
    surface_min: '',
    surface_max: '',
    type_bien: '',
  });

  // Fetch all announcements on mount
  useEffect(() => {
    fetchAnnonces();
  }, []);

  const fetchAnnonces = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8000/annonce/");
      setAnnonces(response.data);
    } catch (err) {
      setError("Erreur lors du chargement des annonces.");
    } finally {
      setLoading(false);
    }
  };

  // Handle filter input changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // Handle filter form submission
  const handleFilterSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await axios.get("http://localhost:8000/annonceFiltrer/", { params });
      setAnnonces(response.data);
      setCurrentPage(1); // Reset pagination to page 1
    } catch (err) {
      setError("Erreur lors du filtrage des annonces.");
    } finally {
      setLoading(false);
    }
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      type_transaction: '',
      prix_min: '',
      prix_max: '',
      nb_pieces: '',
      surface_min: '',
      surface_max: '',
      type_bien: '',
    });
    fetchAnnonces();
  };

  // Pagination logic
  const indexOfLastAnnonce = currentPage * annoncesParPage;
  const indexOfFirstAnnonce = indexOfLastAnnonce - annoncesParPage;
  const annoncesCourantes = annonces.slice(indexOfFirstAnnonce, indexOfLastAnnonce);
  const totalPages = Math.ceil(annonces.length / annoncesParPage);

  // Scroll to top
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <>
      <Navbar />
      <main className="container py-5">
        <section className="row">
          {/* Filter Form */}
<div className="col-md-3 mb-4">
            <h2 className="mb-4">Filtrer les annonces</h2>
            <div className="card p-4 shadow-sm">
              <form onSubmit={handleFilterSubmit}>
                <div className="row g-3">
                  <div className="col-12">
                    <label htmlFor="type_transaction" className="form-label">Type de transaction</label>
                    <select
                      id="type_transaction"
                      name="type_transaction"
                      value={filters.type_transaction}
                      onChange={handleFilterChange}
                      className="form-select"
                    >
                      <option value="">Tous</option>
                      <option value="Vente">Vente</option>
                      <option value="Location">Location</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label htmlFor="prix_min" className="form-label">Prix min (€)</label>
                    <input
                      type="number"
                      id="prix_min"
                      name="prix_min"
                      value={filters.prix_min}
                      onChange={handleFilterChange}
                      className="form-control"
                      placeholder="Prix minimum"
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="prix_max" className="form-label">Prix max (€)</label>
                    <input
                      type="number"
                      id="prix_max"
                      name="prix_max"
                      value={filters.prix_max}
                      onChange={handleFilterChange}
                      className="form-control"
                      placeholder="Prix maximum"
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="nb_pieces" className="form-label">Nombre de pièces</label>
                    <input
                      type="number"
                      id="nb_pieces"
                      name="nb_pieces"
                      value={filters.nb_pieces}
                      onChange={handleFilterChange}
                      className="form-control"
                      placeholder="Nombre de pièces"
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="surface_min" className="form-label">Surface min (m²)</label>
                    <input
                      type="number"
                      id="surface_min"
                      name="surface_min"
                      value={filters.surface_min}
                      onChange={handleFilterChange}
                      className="form-control"
                      placeholder="Surface minimum"
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="surface_max" className="form-label">Surface max (m²)</label>
                    <input
                      type="number"
                      id="surface_max"
                      name="surface_max"
                      value={filters.surface_max}
                      onChange={handleFilterChange}
                      className="form-control"
                      placeholder="Surface maximum"
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="type_bien" className="form-label">Type de bien</label>
                    <select
                      id="type_bien"
                      name="type_bien"
                      value={filters.type_bien}
                      onChange={handleFilterChange}
                      className="form-select"
                    >
                      <option value="">Tous</option>
                      <option value="Appartement">Appartement</option>
                      <option value="Maison">Maison</option>
                      <option value="Terrain">Terrain</option>
                    </select>
                  </div>
                  <div className="col-12 mt-3">
                    <button type="submit" className="btn btn-primary w-100">
                      Filtrer
                    </button>
                  </div>
                  <div className="col-12 mt-3">
                    <button
                      type="button"
                      className="btn btn-outline-primary w-100"
                      onClick={resetFilters}
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Liste des annonces */}
          <div className="col-md-9">
            <h2 className="mb-4">Annonces</h2>
            {loading ? (
              <div className="text-center">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Chargement...</span>
                </div>
              </div>
            ) : error ? (
              <p>{error}</p>
            ) : annoncesCourantes.length === 0 ? (
              <p className="text-center">Aucune annonce trouvée.</p>
            ) : (
              <>
                <div className="row g-4">
                  {annoncesCourantes.map((annonce) => (
                    <div key={annonce.id} className="col-md-6 col-lg-4">
                      <div className="card h-100 shadow-sm">
                        {/* Carrousel photos */}
                        {annonce.bien?.photos?.length > 0 ? (
                          <div id={`carousel-${annonce.id}`} className="carousel slide">
                            <div className="carousel-inner">
                              {annonce.bien.photos.map((photo, idx) => (
                                <div key={idx} className={`carousel-item ${idx === 0 ? "active" : ""}`}>
                                  <img
                                    src={`http://localhost:8000${photo.url}`}
                                    className="d-block w-100"
                                    alt={photo.legende || "Photo"}
                                    style={{ height: "200px", objectFit: "cover" }}
                                  />
                                </div>
                              ))}
                            </div>
                            {annonce.bien.photos.length > 1 && (
                              <>
                                <button className="carousel-control-prev" type="button" data-bs-target={`#carousel-${annonce.id}`} data-bs-slide="prev">
                                  <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                                  <span className="visually-hidden">Previous</span>
                                </button>
                                <button className="carousel-control-next" type="button" data-bs-target={`#carousel-${annonce.id}`} data-bs-slide="next">
                                  <span className="carousel-control-next-icon" aria-hidden="true"></span>
                                  <span className="visually-hidden">Next</span>
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <img src="https://via.placeholder.com/300x200?text=Aucune+photo" className="d-block w-100" alt="Aucune photo" style={{ height: "200px", objectFit: "cover" }} />
                        )}

                        <div className="card-body">
                          <h5 className="card-title">{annonce.titre}</h5>
                          <p className="card-text">{annonce.description}</p>
                          <ul className="list-unstyled">
                            <li><strong>Type :</strong> {annonce.type_transaction}</li>
                            <li><strong>Prix :</strong> {annonce.bien?.prix ?? 'N/A'} €</li>
                            <li><strong>Surface :</strong> {annonce.bien?.surface ?? 'N/A'} m²</li>
                            <li><strong>Pièces :</strong> {annonce.bien?.nb_pieces ?? 'N/A'}</li>
                            <li><strong>Ville :</strong> {annonce.bien?.adresse?.ville ?? 'N/A'}</li>
                          </ul>
                        </div>
                        <div className="card-footer text-end">

                          <Link to={`/annonce/${annonce.id}`} className="btn btn-primary btn-sm">
                                Voir détails
                          </Link>

                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                <nav className="mt-4">
                  <ul className="pagination justify-content-center">
                    {Array.from({ length: totalPages }, (_, idx) => (
                      <li key={idx} className={`page-item ${currentPage === idx + 1 ? "active" : ""}`}>
                        <button className="page-link" onClick={() => setCurrentPage(idx + 1)}>
                          {idx + 1}
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>

                {/* Bouton Retour en haut */}
                <div className="text-center mt-3">
                  <button className="btn btn-secondary" onClick={scrollToTop}>
                    Retour en haut
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </>
  );
};

export default AnnoncesFiltrees;
