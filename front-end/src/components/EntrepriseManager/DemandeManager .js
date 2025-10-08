import React, { useState, useEffect } from 'react';
import { FileText, Check, X, Search, Eye, Building, User, Calendar, FilePlus, Home, Euro, MessageSquare, Info } from 'lucide-react';
import axios from 'axios';

const DemandeManager = () => {
  const [demandes, setDemandes] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showContratModal, setShowContratModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [currentDemande, setCurrentDemande] = useState(null);
  const [contratData, setContratData] = useState({
    date_debut: '',
    date_fin: '',
    montant: ''
  });
  const entreprise_id = sessionStorage.getItem('entreprise_id');

  const traiterDemande = async (demandeId, statut) => {
    try {
      if (statut === 'accepter') {
        const demande = demandes.find(d => d.id === demandeId);
        setCurrentDemande(demande);
        setShowContratModal(true);
      } else {
        // Pour le refus, on traite directement
        await axios.put('http://localhost:8000/EntrepriseManage/traiterDemande/', {
          id: demandeId,
          statut: statut
        });
        fetchDemandes();
      }
    } catch (err) {
      console.error("Erreur lors du traitement:", err);
      setError("Erreur lors du traitement de la demande");
    }
  };

  const creerContrat = async () => {
    const today = new Date().toISOString().split('T')[0];
    try {
      const response = await axios.post('http://localhost:8000/EntrepriseManage/contrats/', {
        demande_id: currentDemande.id,
        date_debut: contratData.date_debut,
        date_fin: contratData.date_fin || null,
        montant: contratData.montant,
        type_contrat: currentDemande.type_transaction,
        client: currentDemande.client,         
        bien: currentDemande.annonce_detail.bien.id,
        annonce: currentDemande.annonce,    
        entreprise: currentDemande.entreprise,  
        signature_entreprise: today
      });

      if (response.status === 201) {
        // Mettre à jour la demande comme acceptée
        await axios.put('http://localhost:8000/EntrepriseManage/traiterDemande/', {
          id: currentDemande.id,
          statut: 'accepter'
        });

        setShowContratModal(false);
        setCurrentDemande(null);
        setContratData({ date_debut: '', date_fin: '', montant: '' });
        fetchDemandes();
      }

      if (response.status === 226) {
        const confirm = window.confirm(response.data.msg + ", Vouliver le rejeter???");
        if(confirm) {
          setShowContratModal(false);
          setCurrentDemande(null);
          setContratData({ date_debut: '', date_fin: '', montant: '' });
          fetchDemandes();
          traiterDemande(currentDemande.id, "refuser");
        }
      }
    } catch (err) {
      console.error("Erreur lors de la création du contrat:", err);
      setError("Erreur lors de la création du contrat");
    }
  };

  const fetchDemandes = async () => {
    try {
      const response = await axios.get('http://localhost:8000/EntrepriseManage/demandes/', { params : { "entreprise" : entreprise_id }});
      setDemandes(response.data);
    } catch (err) {
      console.error("Erreur:", err);
      setError("Erreur lors du chargement des demandes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDemandes();
  }, [reloadKey]);

  // Filtrer les demandes selon le terme de recherche
  const filteredDemandes = demandes.filter(demande =>
    demande.client_nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    demande.client_prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    demande.type_transaction?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    demande.statut?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    demande.entreprise_nom?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetContratForm = () => {
    setShowContratModal(false);
    setCurrentDemande(null);
    setContratData({
      date_debut: '',
      date_fin: '',
      montant: '',
      type_contrat: '',
      client: currentDemande?.client || '',
      bien: currentDemande?.bien || '',
      annonce: currentDemande?.id || '',
      entreprise: currentDemande?.entreprise || ''
    });
  };

  const showDetails = (demande) => {
    setCurrentDemande(demande);
    setShowDetailModal(true);
  };

  if (loading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
            <p className="mt-3 text-muted">Chargement des demandes...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-danger" role="alert">
          {error}
          <button 
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={() => setReloadKey(prev => prev + 1)}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Modal de création de contrat */}
      {showContratModal && currentDemande && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Créer un contrat</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => resetContratForm()}
                ></button>
              </div>
              <div className="modal-body">
                <h5 className="mb-4">Création d'un contrat pour la demande #{currentDemande.id}</h5>
                
                <div className="row mb-4">
                  <div className="col-md-6">
                    <div className="info-card p-3 rounded">
                      <h6 className="text-muted mb-3">Informations générales</h6>
                      <div className="d-flex align-items-center mb-2">
                        <span className={`badge ${
                          currentDemande.type_transaction === 'location' ? 'bg-info' : 'bg-primary'
                        } me-2`}>
                          {currentDemande.type_transaction}
                        </span>
                        <small className="text-muted">Type de transaction</small>
                      </div>
                      
                      <div className="d-flex align-items-center mb-2">
                        <User size={16} className="text-primary me-2" />
                        <span className="fw-medium">{currentDemande.client_detail.prenom} {currentDemande.client_detail.nom}</span>
                      </div>
                      
                      <div className="d-flex align-items-center">
                        <Building size={16} className="text-primary me-2" />
                        <span className="fw-medium">{currentDemande.entreprise_detail.nom_entreprise}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <div className="info-card p-3 rounded">
                      <h6 className="text-muted mb-3">Montants</h6>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Montant du bien:</span>
                        <span className="fw-medium">{currentDemande.annonce_detail.bien.prix} €</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span className="text-muted">Montant proposé:</span>
                        <span className="fw-medium text-primary">{currentDemande.montant_proposee} €</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="contract-form-section">
                  <h6 className="text-muted mb-3">Détails du contrat</h6>
                  
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-medium">Date de début <span className="text-danger">*</span></label>
                      <input
                        type="date"
                        className="form-control border-primary-soft"
                        value={contratData.date_debut}
                        onChange={(e) => setContratData({ ...contratData, date_debut: e.target.value })}
                        required
                      />
                    </div>
                    {currentDemande.type_transaction === 'location' && (
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-medium">Date de fin</label>
                        <input
                          type="date"
                          className="form-control border-primary-soft"
                          value={contratData.date_fin}
                          onChange={(e) => setContratData({ ...contratData, date_fin: e.target.value })}
                        />
                      </div>
                    )}

                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-medium">Montant <span className="text-danger">*</span></label>
                      <div className="input-group">
                        <input
                          type="number"
                          className="form-control border-primary-soft"
                          value={contratData.montant}
                          onChange={(e) => setContratData({ ...contratData, montant: e.target.value })}
                          required
                          step="0.01"
                        />
                        <span className="input-group-text bg-primary-soft text-primary border-primary-soft">€</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer bg-light">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4"
                  onClick={() => resetContratForm()}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-primary rounded-pill px-4 d-flex align-items-center"
                  onClick={creerContrat}
                  disabled={!contratData.date_debut || !contratData.montant }
                >
                  <FilePlus size={14} className="me-1" />
                  Créer le contrat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de détail des demandes */}
      {showDetailModal && currentDemande && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Détails de la demande #{currentDemande.id}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDetailModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">
                          <User size={16} className="me-2" />
                          Informations client
                        </h6>
                      </div>
                      <div className="card-body">
                        <p className="mb-1"><strong>Nom complet:</strong> {currentDemande.client_detail.prenom} {currentDemande.client_detail.nom}</p>
                        <p className="mb-1"><strong>Email:</strong> {currentDemande.client_detail.email}</p>
                        <p className="mb-1"><strong>Téléphone:</strong> {currentDemande.client_detail.telephone}</p>
                        <p className="mb-0"><strong>Adresse:</strong> {currentDemande.client_detail.adresse}</p>
                      </div>
                    </div>

                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">
                          <Building size={16} className="me-2" />
                          Informations entreprise
                        </h6>
                      </div>
                      <div className="card-body">
                        <p className="mb-1"><strong>Nom:</strong> {currentDemande.entreprise_detail.nom_entreprise}</p>
                        <p className="mb-1"><strong>Email:</strong> {currentDemande.entreprise_detail.email_contact}</p>
                        <p className="mb-1"><strong>Téléphone:</strong> {currentDemande.entreprise_detail.telephone}</p>
                        <p className="mb-0"><strong>Adresse:</strong> {currentDemande.entreprise_detail.adresse}, {currentDemande.entreprise_detail.code_postal} {currentDemande.entreprise_detail.ville}</p>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="card mb-4">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">
                          <Home size={16} className="me-2" />
                          Informations sur le bien
                        </h6>
                      </div>
                      <div className="card-body">
                        <p className="mb-1"><strong>Type:</strong> {currentDemande.annonce_detail.bien.type_bien}</p>
                        <p className="mb-1"><strong>Surface:</strong> {currentDemande.annonce_detail.bien.surface} m²</p>
                        <p className="mb-1"><strong>Pièces:</strong> {currentDemande.annonce_detail.bien.nb_pieces}</p>
                        <p className="mb-1"><strong>Classe énergétique:</strong> {currentDemande.annonce_detail.bien.classe_energetique}</p>
                        <p className="mb-1"><strong>Adresse:</strong> {currentDemande.annonce_detail.bien.adresse.adresse_immobilier}, {currentDemande.annonce_detail.bien.adresse.code_postal} {currentDemande.annonce_detail.bien.adresse.ville}</p>
                      </div>
                    </div>

                    <div className="card">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">
                          <Info size={16} className="me-2" />
                          Détails de la demande
                        </h6>
                      </div>
                      <div className="card-body">
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Type de transaction:</strong></span>
                          <span className={`badge ${
                            currentDemande.type_transaction === 'location' ? 'bg-info' : 'bg-primary'
                          }`}>
                            {currentDemande.type_transaction}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Prix du bien:</strong></span>
                          <span><Euro size={14} className="me-1" />{currentDemande.annonce_detail.bien.prix}</span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Montant proposé:</strong></span>
                          <span className="text-primary"><Euro size={14} className="me-1" />{currentDemande.montant_proposee}</span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Statut:</strong></span>
                          <span className={`badge ${
                            currentDemande.statut === 'accepter' ? 'bg-success' :
                            currentDemande.statut === 'refuser' ? 'bg-danger' : 'bg-warning'
                          }`}>
                            {currentDemande.statut}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Date de la demande:</strong></span>
                          <span>{new Date(currentDemande.date_demande).toLocaleDateString()}</span>
                        </div>
                        {currentDemande.message && (
                          <div className="mt-3">
                            <p className="mb-1"><strong><MessageSquare size={14} className="me-1" />Message du client:</strong></p>
                            <p className="text-muted p-2 bg-light rounded">{currentDemande.message}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDetailModal(false)}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Gestion des Demandes</h2>
        <button 
          className="btn btn-outline-primary"
          onClick={fetchDemandes}
        >
          Actualiser
        </button>
      </div>

      <div className="card shadow-sm" style={{ maxWidth: '1200px' }}>
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Demandes en attente</h5>
          <div className="input-group" style={{width: '300px'}}>
            <span className="input-group-text">
              <Search size={16} />
            </span>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Rechercher..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="card-body">
          {filteredDemandes.length === 0 ? (
            <div className="text-center py-5">
              <FileText size={48} className="text-muted mb-3" />
              <p className="text-muted">Aucune demande trouvée</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Type</th>
                    <th>Client</th>
                    <th>Entreprise</th>
                    <th>Date</th>
                    <th>Montant</th>
                    <th>Montant Proposée</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDemandes.map(demande => (
                    <tr key={demande.id}>
                      <td>
                        <span className="text-muted">#{demande.id}</span>
                      </td>
                      <td>
                        <span className={`badge ${
                          demande.type_transaction === 'location' ? 'bg-info' : 'bg-primary'
                        }`}>
                          {demande.type_transaction}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <User size={16} className="text-muted me-2" />
                          {demande.client_detail.prenom} {demande.client_detail.nom}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Building size={16} className="text-muted me-2" />
                          {demande.entreprise_detail.nom_entreprise}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Calendar size={16} className="text-muted me-2" />
                          {new Date(demande.date_demande).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <span className={`text-muted me-2`}>
                          {demande.annonce_detail.bien.prix}
                        </span>
                      </td>
                      <td>
                        <span className={`text-muted me-2`}>
                          {demande.montant_proposee}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${
                          demande.statut === 'accepter' ? 'bg-success' :
                          demande.statut === 'refuser' ? 'bg-danger' : 'bg-warning'
                        }`}>
                          {demande.statut}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group">
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            title="Voir les détails"
                            onClick={() => showDetails(demande)}
                          >
                            <Eye size={14} />
                          </button>
                          {demande.statut === 'en_attente' && (
                            <>
                              <button 
                                className="btn btn-sm btn-success"
                                onClick={() => traiterDemande(demande.id, 'accepter')}
                                title="Accepter la demande"
                              >
                                <Check size={14} />
                              </button>
                              <button 
                                className="btn btn-sm btn-danger"
                                onClick={() => traiterDemande(demande.id, 'refuser')}
                                title="Refuser la demande"
                              >
                                <X size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        <div className="card-footer">
          <small className="text-muted">
            Total: {filteredDemandes.length} demande(s) • 
            En attente: {demandes.filter(d => d.statut === 'en_attente').length} • 
            Acceptées: {demandes.filter(d => d.statut === 'accepter').length} • 
            Refusées: {demandes.filter(d => d.statut === 'refuser').length}
          </small>
        </div>
      </div>
    </div>
  );
};

export default DemandeManager;