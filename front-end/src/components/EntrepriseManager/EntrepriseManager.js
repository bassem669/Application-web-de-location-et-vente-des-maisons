import React, { useState, useEffect } from 'react';
import { Building, MapPin, Phone, Mail, User, Calendar, Star, Edit, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const EntrepriseProfile = () => {
  const [entreprise, setEntreprise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const id = user ? user.id : null;
  
  useEffect(() => {
    fetchEntreprise();
  }, [id]);

  const fetchEntreprise = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/EntrepriseManage/entreprise/`, { params: { "entrepreneur": id } });
      
      if (response.status === 200) {
        setEntreprise(response.data);
        sessionStorage.setItem("entreprise_id", response.data.id);
      }
    } catch (err) {
      setError("Erreur lors du chargement de l'entreprise");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleModifier = () => {
    navigate(`/modifier-entreprise/${entreprise.id}`);
  };

  if (loading) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="mt-3 text-muted">Chargement des informations de l'entreprise...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="alert alert-danger p-4 rounded-lg max-w-md mx-auto">
            <p>{error}</p>
            <button 
              onClick={() => navigate('/entreprises')}
              className="btn btn-primary mt-3"
            >
              Retour à la liste
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container">
        {/* Bouton de retour */}
        <div className="mb-4">
          <button 
            onClick={() => navigate(-1)} 
            className="btn btn-outline-secondary d-flex align-items-center"
          >
            <ArrowLeft size={18} className="me-2" />
            Retour
          </button>
        </div>

        {/* Carte principale */}
        <div className="card shadow-sm" style={{ maxWidth: '1200px' }}>
          {/* En-tête avec bannière */}
          <div className="bg-primary position-relative" style={{ height: '180px' }}>
            <div className="position-absolute bottom-0 start-4 translate-y-50">
              <div className="bg-white p-3 rounded-circle shadow">
                <Building size={48} className="text-primary" />
              </div>
            </div>
          </div>

          {/* Contenu */}
          <div className="card-body pt-5">
            <div className="d-flex justify-content-between align-items-start mb-4">
              <div>
                <h1 className="card-title h2 mb-2">{entreprise.nom_entreprise}</h1>
                <div className="d-flex align-items-center text-muted">
                  <MapPin size={18} className="me-1" />
                  <span>{entreprise.adresse}, {entreprise.code_postal} {entreprise.ville}</span>
                </div>
              </div>
              <button className="btn btn-primary d-flex align-items-center" onClick={handleModifier}>
                <Edit size={18} className="me-2" />
                Modifier
              </button>
            </div>

            <div className="row g-4">
              {/* Informations de contact */}
              <div className="col-md-6">
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-header bg-transparent border-0">
                    <h3 className="h5 mb-0 d-flex align-items-center">
                      <Mail className="text-primary me-2" size={20} />
                      Informations de contact
                    </h3>
                  </div>
                  <div className="card-body">
                    <div className="d-flex align-items-center mb-3">
                      <Mail className="text-muted me-3" size={18} />
                      <a href={`mailto:${entreprise.email_contact}`} className="text-decoration-none">
                        {entreprise.email_contact}
                      </a>
                    </div>
                    <div className="d-flex align-items-center mb-3">
                      <Phone className="text-muted me-3" size={18} />
                      <a href={`tel:${entreprise.telephone}`} className="text-decoration-none text-dark">
                        {entreprise.telephone}
                      </a>
                    </div>
                    <div className="d-flex align-items-center">
                      <MapPin className="text-muted me-3" size={18} />
                      <span className="text-dark">
                        {entreprise.adresse}, {entreprise.code_postal} {entreprise.ville}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Entrepreneur responsable */}
              <div className="col-md-6">
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-header bg-transparent border-0">
                    <h3 className="h5 mb-0 d-flex align-items-center">
                      <User className="text-success me-2" size={20} />
                      Entrepreneur responsable
                    </h3>
                  </div>
                  <div className="card-body">
                    {entreprise.entrepreneur ? (
                      <div>
                        <h5 className="mb-3">{entreprise.entrepreneur.prenom} {entreprise.entrepreneur.nom}</h5>
                        <div className="d-flex align-items-center mb-2">
                          <Mail className="text-muted me-3" size={16} />
                          <a href={`mailto:${entreprise.entrepreneur.email}`} className="text-decoration-none text-dark small">
                            {entreprise.entrepreneur.email}
                          </a>
                        </div>
                        <div className="d-flex align-items-center mb-2">
                          <Phone className="text-muted me-3" size={16} />
                          <span className="text-dark small">{entreprise.entrepreneur.telephone}</span>
                        </div>
                        <div className="d-flex align-items-center mb-2">
                          <Calendar className="text-muted me-3" size={16} />
                          <span className="text-dark small">
                            Né(e) le {new Date(entreprise.entrepreneur.date_naissance).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="mt-3">
                          <h6 className="mb-2">Rôles :</h6>
                          <div>
                            {entreprise.entrepreneur.roles.map((role, index) => (
                              <span key={index} className="badge bg-secondary me-1">
                                {role}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted">Aucun entrepreneur assigné</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Statistiques */}
              <div className="col-md-6">
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-header bg-transparent border-0">
                    <h3 className="h5 mb-0">Statistiques</h3>
                  </div>
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                      <span className="text-muted">Nombre d'annonces</span>
                      <span className="fw-bold fs-5">{entreprise.nb_annonce}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                      <span className="text-muted">Abonnés</span>
                      <span className="fw-bold fs-5">{entreprise.nb_suivre}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted">Avis moyen</span>
                      <div className="d-flex align-items-center">
                        {entreprise.avisMoyen ? (
                          <>
                            <span className="fw-bold fs-5 me-1">{entreprise.avisMoyen}</span>
                            <Star size={18} className="text-warning" fill="currentColor" />
                          </>
                        ) : (
                          <span className="text-muted">Aucun avis</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Métadonnées */}
              <div className="col-md-6">
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-header bg-transparent border-0">
                    <h3 className="h5 mb-0">Informations</h3>
                  </div>
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                      <span className="text-muted">Créée le</span>
                      <span className="fw-medium">{new Date(entreprise.cree_le).toLocaleDateString()}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                      <span className="text-muted">Modifiée le</span>
                      <span className="fw-medium">{new Date(entreprise.maj_le).toLocaleDateString()}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted">ID</span>
                      <span className="fw-medium font-monospace">#{entreprise.id}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntrepriseProfile;