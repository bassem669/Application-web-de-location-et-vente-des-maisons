import axios from 'axios';
import React, { useState, useEffect } from 'react';
import Navbar from '../NavBar';
import { Link } from 'react-router-dom';

const EntrepriseList = () => {
  const [entreprises, setEntreprises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('nom');

  useEffect(() => {
    const fetchEntreprises = async () => {
    try {
      const response = await axios.get('http://localhost:8000/entreprises/');
      setEntreprises(response.data);
    } catch (err) {
      console.error("Erreur:", err);
      setError("Erreur lors du chargement listes d'entreprises");
    } finally {
      setLoading(false);
    }
    }

    fetchEntreprises();
  }, []);

  // Fonction pour formater le numéro de téléphone
  const formatPhoneNumber = (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
    }
    return phone;
  };

  // Fonction pour afficher les étoiles de notation
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={i} className="bi bi-star-fill text-warning"></i>);
    }

    if (hasHalfStar) {
      stars.push(<i key="half" className="bi bi-star-half text-warning"></i>);
    }

    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<i key={`empty-${i}`} className="bi bi-star text-warning"></i>);
    }

    return stars;
  };

  // Filtrer et trier les entreprises
  const filteredAndSortedEntreprises = entreprises
    .filter(entreprise => 
      entreprise.nom_entreprise.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entreprise.ville.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'nom') {
        return a.nom_entreprise.localeCompare(b.nom_entreprise);
      } else if (sortBy === 'ville') {
        return a.ville.localeCompare(b.ville);
      } else if (sortBy === 'notes') {
        return b.avisMoyen - a.avisMoyen;
      }
      return 0;
    });

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="mt-3">Chargement des entreprises...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger text-center" role="alert">
        {error}
      </div>
    );
  }

  return (
    <>
    <Navbar />
    <div className="container my-4">
      <div className="row mb-4">
        <div className="col">
          <h1 className="text-center">Liste des entreprises</h1>
          <p className="text-center text-muted">Découvrez nos entreprises partenaires</p>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-6 mb-2">
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Rechercher par nom ou ville..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="col-md-6 mb-2">
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-sort-down"></i>
            </span>
            <select 
              className="form-select" 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="nom">Trier par nom</option>
              <option value="ville">Trier par ville</option>
              <option value="notes">Trier par notes</option>
            </select>
          </div>
        </div>
      </div>

      {filteredAndSortedEntreprises.length === 0 ? (
        <div className="alert alert-info text-center" role="alert">
          Aucune entreprise ne correspond à votre recherche.
        </div>
      ) : (
        <div className="row">
          {filteredAndSortedEntreprises.map((entreprise) => (
            <div key={entreprise.id} className="col-lg-4 col-md-6 mb-4">
              <div className="card h-100 shadow-sm">
                <div className="card-header bg-light">
                  <h5 className="card-title mb-0">{entreprise.nom_entreprise}</h5>
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                        {renderStars(entreprise.avisMoyen ?? 0)}
                        <span className="ms-2 text-muted small">
                            ({entreprise.avisMoyen != null ? entreprise.avisMoyen.toFixed(0) : "N/A"})
                        </span>
                        </div>

                      <span className="badge bg-primary">
                        <i className="bi bi-geo-alt me-1"></i>
                        {entreprise.ville}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="mb-1">
                      <i className="bi bi-geo me-2 text-muted"></i>
                      {entreprise.adresse}
                    </p>
                    <p className="mb-0">
                      {entreprise.code_postal} {entreprise.ville}
                    </p>
                  </div>

                  <div className="mb-3">
                    <p className="mb-1">
                      <i className="bi bi-envelope me-2 text-muted"></i>
                      <a href={`mailto:${entreprise.email_contact}`} className="text-decoration-none">
                        {entreprise.email_contact}
                      </a>
                    </p>
                    <p className="mb-0">
                      <i className="bi bi-telephone me-2 text-muted"></i>
                      <a href={`tel:${entreprise.telephone}`} className="text-decoration-none">
                        {formatPhoneNumber(entreprise.telephone)}
                      </a>
                    </p>
                  </div>

                  <div className="d-flex justify-content-around text-center border-top pt-3">
                    <div>
                      <div className="fw-bold text-primary">{entreprise.nb_suivre || 0}</div>
                      <div className="small text-muted">Abonnés</div>
                    </div>
                    <div>
                      <div className="fw-bold text-primary">{entreprise.nb_annonce || 0}</div>
                      <div className="small text-muted">Annonces</div>
                    </div>
                  </div>
                </div>
                <div className="card-footer bg-transparent">
                  <small className="text-muted">
                    Inscrite le {new Date(entreprise.cree_le).toLocaleDateString('fr-FR')}
                  </small>
                </div>
                <Link 
                    to={`/entreprise/${entreprise.id}`} 
                    className="btn btn-sm btn-outline-primary"
                  >
                    Voir détails
                  </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" />
    </div>
    </>
  );
};

export default EntrepriseList;