import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from '../NavBar';

const API_URL = "http://localhost:8000/demandes/";

function DemandeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [demande, setDemande] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const clientId = user?.id;

  const fetchDemande = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}${id}/?client=${clientId}`);
      setDemande(response.data);
    } catch (error) {
      console.error("Erreur chargement demande :", error.response?.data || error);
      setError("Erreur lors du chargement de la demande. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (clientId) {
      fetchDemande();
    }
  }, [id, clientId]);

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_URL}${id}/?client=${clientId}`);
      navigate("/demandes", { 
        state: { message: "Demande supprimée avec succès", type: "success" } 
      });
    } catch (error) {
      console.error("Erreur suppression demande :", error.response?.data || error);
      setError("Erreur lors de la suppression de la demande. Veuillez réessayer.");
      setShowDeleteConfirm(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      const updatedData = {
        message: document.getElementById("message").value,
        montant_proposee: parseFloat(document.getElementById("montant").value),
        client: clientId
      };
      
      const response = await axios.put(`${API_URL}${id}/`, updatedData);
      setDemande(response.data);
      setIsEditing(false);
      setError(null);
    } catch (error) {
      console.error("Erreur modification demande :", error.response?.data || error);
      setError("Erreur lors de la modification de la demande. Veuillez réessayer.");
    }
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour déterminer la classe CSS selon le statut
  const getStatusBadgeClass = (statut) => {
    switch(statut) {
      case 'accepter':
        return 'success';
      case 'refuser':
        return 'danger';
      case 'en_attente':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  // Obtenir l'icône selon le type de transaction
  const getTransactionIcon = (type) => {
    switch(type) {
      case 'achat':
        return 'bi-cart-plus';
      case 'vente':
        return 'bi-cart-dash';
      case 'location':
        return 'bi-house-door';
      case 'estimation':
        return 'bi-graph-up';
      default:
        return 'bi-question-circle';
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
            <span className="ms-3 fs-5 align-self-center">Chargement de la demande...</span>
          </div>
        </div>
      </>
    );
  }

  if (error && !demande) {
    return (
      <>
        <Navbar />
        <div className="container mt-4">
          <div className="alert alert-danger d-flex align-items-center" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
            <div className="flex-grow-1">{error}</div>
            <button className="btn btn-sm btn-outline-danger ms-3" onClick={fetchDemande}>
              Réessayer
            </button>
          </div>
          <div className="text-center mt-4">
            <Link to="/demandes" className="btn btn-primary">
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
              <Link to="/demandes" className="text-decoration-none">
                Mes demandes
              </Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Détail de la demande #{demande.id}
            </li>
          </ol>
        </nav>

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="h2 mb-0">
            <i className="bi bi-file-text me-2"></i>
            Détail de la demande
          </h1>
          <Link to="/demandes" className="btn btn-outline-secondary">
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
                <i className={`bi ${getTransactionIcon(demande.type_transaction)} me-2`}></i>
                Demande #{demande.id}
              </h5>
              <span className={`badge bg-${getStatusBadgeClass(demande.statut)} fs-6`}>
                {demande.statut.replace('_', ' ')}
              </span>
            </div>
          </div>
          
          <div className="card-body">
            {/* Navigation par onglets */}
            <ul className="nav nav-tabs mb-4" id="demandeTabs" role="tablist">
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
                  className={`nav-link ${activeTab === "annonce" ? "active" : ""}`}
                  onClick={() => setActiveTab("annonce")}
                >
                  <i className="bi bi-house me-2"></i>
                  Annonce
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
                      <label className="form-label fw-semibold text-muted">Type de transaction</label>
                      <div className="fs-5">
                        <i className={`bi ${getTransactionIcon(demande.type_transaction)} me-2`}></i>
                        {demande.type_transaction}
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Date de la demande</label>
                      <div className="fs-5">
                        <i className="bi bi-calendar-event me-2"></i>
                        {formatDate(demande.date_demande)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className="form-label fw-semibold text-muted">Montant proposé</label>
                    <div className="fs-5 text-primary fw-bold">
                      {formatMontant(demande.montant_proposee)}
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className="form-label fw-semibold text-muted">Message</label>
                    {isEditing ? (
                      <>
                        <textarea 
                          id="message"
                          defaultValue={demande.message}
                          className="form-control"
                          rows="5"
                          placeholder="Décrivez votre demande..."
                          required
                        />
                        <div className="mt-3">
                          <label className="form-label fw-semibold text-muted">Montant proposé</label>
                          <input 
                            id="montant"
                            type="number" 
                            step="0.01"
                            defaultValue={demande.montant_proposee}
                            className="form-control"
                            required
                          />
                        </div>
                      </>
                    ) : (
                      <div className="p-3 bg-light rounded border">
                        {demande.message || (
                          <span className="text-muted fst-italic">Aucun message fourni</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Onglet Client */}
              {activeTab === "client" && demande.client_detail && (
                <div className="tab-pane fade show active">
                  <h6 className="border-bottom pb-2 mb-3">Informations du client</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Nom complet</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-person me-2"></i>
                        {demande.client_detail.prenom} {demande.client_detail.nom}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Email</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-envelope me-2"></i>
                        {demande.client_detail.email}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Téléphone</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-telephone me-2"></i>
                        {demande.client_detail.telephone}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Date de naissance</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-calendar me-2"></i>
                        {new Date(demande.client_detail.date_naissance).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label fw-semibold text-muted">Adresse</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-geo-alt me-2"></i>
                        {demande.client_detail.adresse}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Date d'inscription</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-clock-history me-2"></i>
                        {formatDate(demande.client_detail.cree_le)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Onglet Entreprise */}
              {activeTab === "entreprise" && demande.entreprise_detail && (
                <div className="tab-pane fade show active">
                  <h6 className="border-bottom pb-2 mb-3">Informations de l'entreprise</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Nom de l'entreprise</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-building me-2"></i>
                        {demande.entreprise_detail.nom_entreprise}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Note moyenne</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-star-fill text-warning me-2"></i>
                        {demande.entreprise_detail.avisMoyen}/5
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label fw-semibold text-muted">Adresse</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-geo-alt me-2"></i>
                        {demande.entreprise_detail.adresse}, {demande.entreprise_detail.code_postal} {demande.entreprise_detail.ville}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Email</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-envelope me-2"></i>
                        {demande.entreprise_detail.email_contact}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Téléphone</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-telephone me-2"></i>
                        {demande.entreprise_detail.telephone}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Propriétaire</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-person-badge me-2"></i>
                        {demande.entreprise_detail.entrepreneur.prenom} {demande.entreprise_detail.entrepreneur.nom}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Nombre d'annonces</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-house me-2"></i>
                        {demande.entreprise_detail.nb_annonce}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Onglet Annonce */}
              {activeTab === "annonce" && demande.annonce_detail && (
                <div className="tab-pane fade show active">
                  <h6 className="border-bottom pb-2 mb-3">Informations de l'annonce</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Titre</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-tag me-2"></i>
                        {demande.annonce_detail.titre}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Statut</label>
                      <div className="d-flex align-items-center">
                        <span className={`badge bg-${demande.annonce_detail.statut === 'active' ? 'success' : 'secondary'} me-2`}>
                          {demande.annonce_detail.statut}
                        </span>
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label fw-semibold text-muted">Description</label>
                      <div className="p-3 bg-light rounded border">
                        {demande.annonce_detail.description}
                      </div>
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-semibold text-muted">Vues</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-eye me-2"></i>
                        {demande.annonce_detail.nb_vue}
                      </div>
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-semibold text-muted">Favoris</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-heart me-2"></i>
                        {demande.annonce_detail.nb_favoris}
                      </div>
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-semibold text-muted">Demandes</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-chat-dots me-2"></i>
                        {demande.annonce_detail.nb_demande}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Date de création</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-calendar me-2"></i>
                        {formatDate(demande.annonce_detail.cree_le)}
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold text-muted">Dernière modification</label>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-clock me-2"></i>
                        {formatDate(demande.annonce_detail.maj_le)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="card-footer bg-light">
            {isEditing ? (
              <div className="d-flex gap-2 justify-content-end">
                <button className="btn btn-outline-secondary" onClick={handleCancelEdit}>
                  <i className="bi bi-x-circle me-1"></i> Annuler
                </button>
                <button className="btn btn-primary" onClick={handleSave}>
                  <i className="bi bi-check-circle me-1"></i> Enregistrer
                </button>
              </div>
            ) : (
              demande.statut !== "accepter" ? (
              <div className="d-flex gap-2 justify-content-end">
                <button 
                  className="btn btn-outline-danger" 
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={demande.statut !== 'en_attente'}
                >
                  <i className="bi bi-trash me-1"></i> Supprimer
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleEdit}
                  disabled={demande.statut !== 'en_attente'}
                >
                  <i className="bi bi-pencil me-1"></i> Modifier
                </button>
              </div>) : 
              (
                <div className="d-flex gap-2 justify-content-end">
                  <Link 
                    className="btn btn-outline-danger" 
                    to={"/contrat/"}
                  >
                    <i className="bi bi-trash me-1"></i> Voir le contrat
                  </Link>
                </div>
              )
            )}
          </div>
        </div>

        {/* Modal de confirmation de suppression */}
        {showDeleteConfirm && (
          <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Confirmer la suppression</h5>
                  <button type="button" className="btn-close" onClick={() => setShowDeleteConfirm(false)}></button>
                </div>
                <div className="modal-body">
                  <p>Êtes-vous sûr de vouloir supprimer cette demande ? Cette action est irréversible.</p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteConfirm(false)}>
                    Annuler
                  </button>
                  <button type="button" className="btn btn-danger" onClick={handleDelete}>
                    Supprimer définitivement
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default DemandeDetail;