import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import Navbar from '../NavBar';

const API_URL = "http://localhost:8000/contrats/";

function DetailContrat() {
  const { id } = useParams();
  const [contrat, setContrat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("details");
  
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const clientId = user?.id;

  const fetchContrat = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}`,
        {params : {id : id, client : clientId} }
      );
      setContrat(response.data);
    } catch (error) {
      console.error("Erreur chargement contrat :", error.response?.data || error);
      setError("Erreur lors du chargement du contrat. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (clientId) {
      fetchContrat();
    }
  }, [id, clientId]);

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return "Non spécifié";
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour formater la date et l'heure
  const formatDateTime = (dateString) => {
    if (!dateString) return "Non spécifié";
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };


  const refuserContrat = async (contratId) => {
    try {
        const response = await axios.put('http://localhost:8000/contrats/', {
        id: contratId,
        statut: 'refuser' 
        });

        if (response.status === 200) {
        alert('Contrat refusé avec succès !');
        console.log(response.data);
        }
    } catch (err) {
        console.error('Erreur lors du refus du contrat', err);
        alert('Une erreur est survenue lors du refus du contrat.');
    }
    };

  const signerContrat = async (contratId) => {
    try {
        const response = await axios.put('http://localhost:8000/contrats/', {
        id: contratId,
        statut: 'signé'
        });

        if (response.status === 200) {
        alert('Contrat signé avec succès !');
        console.log(response.data);
        }
    } catch (err) {
        console.error('Erreur lors de la signature du contrat', err);
        alert('Une erreur est survenue lors de la signature.');
    }
    };


  // Fonction pour déterminer la classe CSS selon le statut
  const getStatusBadgeClass = (statut) => {
    switch(statut) {
      case 'signé':
        return 'success';
      case 'refuser':
        return 'danger';
      case 'en_attente_signature':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  // Obtenir l'icône selon le type de contrat
  const getContractIcon = (type) => {
    switch(type) {
      case 'vente':
        return 'bi-cart-check';
      case 'location':
        return 'bi-house-check';
      case 'estimation':
        return 'bi-graph-up-arrow';
      default:
        return 'bi-file-earmark-text';
    }
  };

  // Formater un montant en euros
  const formatMontant = (montant) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(montant);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container mt-4">
          <div className="d-flex justify-content-center my-5 py-5">
            <div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}} role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
            <span className="ms-3 fs-5 align-self-center">Chargement du contrat...</span>
          </div>
        </div>
      </>
    );
  }

  if (error && !contrat) {
    return (
      <>
        <Navbar />
        <div className="container mt-4">
          <div className="alert alert-danger d-flex align-items-center" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
            <div className="flex-grow-1">{error}</div>
            <button className="btn btn-sm btn-outline-danger ms-3" onClick={fetchContrat}>
              Réessayer
            </button>
          </div>
          <div className="text-center mt-4">
            <Link to="/contrats" className="btn btn-primary">
              <i className="bi bi-arrow-left me-2"></i>Retour à la liste
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/contrats" className="text-decoration-none">
                Mes contrats
              </Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Détail du contrat #{contrat.id}
            </li>
          </ol>
        </nav>

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="h2 mb-0">
            <i className="bi bi-file-earmark-text me-2"></i>
            Détail du contrat
          </h1>
          <Link to="/contrats" className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left me-2"></i>Retour
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            <div>{error}</div>
          </div>
        )}

        <div className="card mb-4">
          <div className="card-header bg-light">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">
                <i className={`bi ${getContractIcon(contrat.type_contrat)} me-2`}></i>
                Contrat #{contrat.id}
              </h5>
              <span className={`badge bg-${getStatusBadgeClass(contrat.statut)} fs-6`}>
                {contrat.statut.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
          
          <div className="card-body">
            {/* Navigation par onglets */}
            <ul className="nav nav-tabs mb-4" id="contratTabs" role="tablist">
              <li className="nav-item" role="presentation">
                <button 
                  className={`nav-link ${activeTab === "details" ? "active" : ""}`}
                  onClick={() => setActiveTab("details")}
                >
                  <i className="bi bi-info-circle me-2"></i>
                  Détails
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button 
                  className={`nav-link ${activeTab === "client" ? "active" : ""}`}
                  onClick={() => setActiveTab("client")}
                >
                  <i className="bi bi-person me-2"></i>
                  Client
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button 
                  className={`nav-link ${activeTab === "entreprise" ? "active" : ""}`}
                  onClick={() => setActiveTab("entreprise")}
                >
                  <i className="bi bi-building me-2"></i>
                  Entreprise
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button 
                  className={`nav-link ${activeTab === "bien" ? "active" : ""}`}
                  onClick={() => setActiveTab("bien")}
                >
                  <i className="bi bi-house me-2"></i>
                  Bien immobilier
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button 
                  className={`nav-link ${activeTab === "signatures" ? "active" : ""}`}
                  onClick={() => setActiveTab("signatures")}
                >
                  <i className="bi bi-pen me-2"></i>
                  Signatures
                </button>
              </li>
            </ul>

            {/* Contenu des onglets */}
            <div className="tab-content">
              {/* Onglet Détails */}
              {activeTab === "details" && (
                <div className="tab-pane fade show active">
                  <div className="row mb-4">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Type de contrat</label>
                      <div className="fs-5">
                        <i className={`bi ${getContractIcon(contrat.type_contrat)} me-2`}></i>
                        {contrat.type_contrat}
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Montant</label>
                      <div className="fs-5 text-primary fw-bold">
                        {formatMontant(contrat.montant)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="row mb-4">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Date de début</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-calendar-event me-2"></i>
                        {formatDate(contrat.date_debut)}
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Date de fin</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-calendar-event me-2"></i>
                        {formatDate(contrat.date_fin) || "Non spécifié"}
                      </div>
                    </div>
                  </div>

                <div className="row mb-4">
                  <div className="col-md-6 mb-4">
                    <label className="form-label fw-semibold text-muted">Date de signature</label>
                    <div className="d-flex align-items-center">
                      <i className="bi bi-clock-history me-2"></i>
                      {formatDateTime(contrat.signe_le)}
                    </div>
                  </div>
                  {contrat.signature_client ? (
                  <div className="col-md-6 mb-4">
                    <label className="form-label fw-semibold text-muted">Date de signature</label>
                    <div className="d-flex align-items-center">
                            <i className="bi bi-check-circle-fill text-success fs-1"></i>
                            <p className="mt-2 mb-0">Signé le {formatDate(contrat.signature_client)}</p>
                    </div>
                 </div>
                    ) : null}
                  </div>
                </div>
              )}

              {/* Onglet Client */}
              {activeTab === "client" && contrat.client_detail && (
                <div className="tab-pane fade show active">
                  <h6 className="border-bottom pb-2 mb-3">Informations du client</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Nom complet</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-person me-2"></i>
                        {contrat.client_detail.prenom} {contrat.client_detail.nom}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Email</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-envelope me-2"></i>
                        {contrat.client_detail.email}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Téléphone</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-telephone me-2"></i>
                        {contrat.client_detail.telephone}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Date de naissance</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-calendar me-2"></i>
                        {formatDate(contrat.client_detail.date_naissance)}
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label fw-semibold text-muted">Adresse</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-geo-alt me-2"></i>
                        {contrat.client_detail.adresse}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Onglet Entreprise */}
              {activeTab === "entreprise" && contrat.entreprise_detail && (
                <div className="tab-pane fade show active">
                  <h6 className="border-bottom pb-2 mb-3">Informations de l'entreprise</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Nom de l'entreprise</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-building me-2"></i>
                        {contrat.entreprise_detail.nom_entreprise}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Note moyenne</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-star-fill text-warning me-2"></i>
                        {contrat.entreprise_detail.avisMoyen || "Non évaluée"}/5
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label fw-semibold text-muted">Adresse</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-geo-alt me-2"></i>
                        {contrat.entreprise_detail.adresse}, {contrat.entreprise_detail.code_postal} {contrat.entreprise_detail.ville}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Email</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-envelope me-2"></i>
                        {contrat.entreprise_detail.email_contact}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Téléphone</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-telephone me-2"></i>
                        {contrat.entreprise_detail.telephone}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Propriétaire</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-person-badge me-2"></i>
                        {contrat.entreprise_detail.entrepreneur.prenom} {contrat.entreprise_detail.entrepreneur.nom}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Nombre d'annonces</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-house me-2"></i>
                        {contrat.entreprise_detail.nb_annonce}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Onglet Bien immobilier */}
              {activeTab === "bien" && contrat.annonce_detail && contrat.annonce_detail.bien && (
                <div className="tab-pane fade show active">
                  <h6 className="border-bottom pb-2 mb-3">Informations du bien immobilier</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Référence</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-tag me-2"></i>
                        {contrat.annonce_detail.bien.reference}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Type de bien</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-house me-2"></i>
                        {contrat.annonce_detail.bien.type_bien}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Surface</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-aspect-ratio me-2"></i>
                        {contrat.annonce_detail.bien.surface} m²
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Nombre de pièces</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-door-open me-2"></i>
                        {contrat.annonce_detail.bien.nb_pieces}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Prix</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-currency-euro me-2"></i>
                        {formatMontant(contrat.annonce_detail.bien.prix)}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Classe énergétique</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-lightning-charge me-2"></i>
                        {contrat.annonce_detail.bien.classe_energetique}
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label fw-semibold text-muted">Adresse</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-geo-alt me-2"></i>
                        {contrat.annonce_detail.bien.adresse.adresse_immobilier}, {contrat.annonce_detail.bien.adresse.code_postal} {contrat.annonce_detail.bien.adresse.ville}
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label fw-semibold text-muted">Description</label>
                      <div className="p-3 bg-light rounded border">
                        {contrat.annonce_detail.bien.description}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Onglet Signatures */}
              {activeTab === "signatures" && (
                <div className="tab-pane fade show active">
                  <h6 className="border-bottom pb-2 mb-3">État des signatures</h6>
                  <div className="row">
                    <div className="col-md-6 mb-4">
                      <div className="card">
                        <div className="card-header">
                          <h6 className="card-title mb-0">Signature client</h6>
                        </div>
                        <div className="card-body text-center">
                          {contrat.signature_client ? (
                            <>
                              <i className="bi bi-check-circle-fill text-success fs-1"></i>
                              <p className="mt-2 mb-0">Signé le {formatDate(contrat.signature_client)}</p>
                            </>
                          ) : (
                            <>
                              <i className="bi bi-clock-history text-warning fs-1"></i>
                              <p className="mt-2 mb-0">En attente de signature</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 mb-4">
                      <div className="card">
                        <div className="card-header">
                          <h6 className="card-title mb-0">Signature entreprise</h6>
                        </div>
                        <div className="card-body text-center">
                          {contrat.signature_entreprise ? (
                            <>
                              <i className="bi bi-check-circle-fill text-success fs-1"></i>
                              <p className="mt-2 mb-0">Signé le {formatDate(contrat.signature_entreprise)}</p>
                            </>
                          ) : (
                            <>
                              <i className="bi bi-clock-history text-warning fs-1"></i>
                              <p className="mt-2 mb-0">En attente de signature</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {contrat.signature_client ?  null :
            (
            <div className="card-footer bg-light">
                <div className="d-flex gap-2 justify-content-end">

                <button onClick={() => refuserContrat(contrat.id)} className="btn btn-danger">
                    Refuser le contrat
                </button>

                <button onClick={() => signerContrat(contrat.id)} className="btn btn-success">
                    <i className="bi bi-check-circle me-1"></i>Signer le contrat
                </button>
              </div>
            </div>) }
            
          </div>
        </div>
      </div>
    </>
  );
}

export default DetailContrat;