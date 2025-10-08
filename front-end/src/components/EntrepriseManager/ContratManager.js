import React, { useState, useEffect } from 'react';
import { FileText, Eye, Search, User, Building, Home, Calendar, Euro } from 'lucide-react';
import axios from 'axios';

const ContratManager = () => {
  const [contrats, setContrats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [currentContrat, setCurrentContrat] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const entreprise_id = sessionStorage.getItem("entreprise_id");
  
  useEffect(() => {
    fetchContrats();
  }, []);

  const fetchContrats = async () => {
    try {
      const response = await axios.get('http://localhost:8000/EntrepriseManage/contrats/', { params : { "entreprise_id" : entreprise_id } });
      setContrats(response.data);
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setLoading(false);
    }
  };

  const showDetails = (contrat) => {
    setCurrentContrat(contrat);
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
            <p className="mt-3 text-muted">Chargement des contrats...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Modal de détail du contrat */}
      {showDetailModal && currentContrat && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Détails du contrat #{currentContrat.id}</h5>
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
                        <p className="mb-1"><strong>Nom complet:</strong> {currentContrat.client_detail?.prenom} {currentContrat.client_detail?.nom}</p>
                        <p className="mb-1"><strong>Email:</strong> {currentContrat.client_detail?.email}</p>
                        <p className="mb-1"><strong>Téléphone:</strong> {currentContrat.client_detail?.telephone}</p>
                        <p className="mb-0"><strong>Adresse:</strong> {currentContrat.client_detail?.adresse}</p>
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
                        <p className="mb-1"><strong>Nom:</strong> {currentContrat.entreprise_detail?.nom_entreprise}</p>
                        <p className="mb-1"><strong>Email:</strong> {currentContrat.entreprise_detail?.email_contact}</p>
                        <p className="mb-1"><strong>Téléphone:</strong> {currentContrat.entreprise_detail?.telephone}</p>
                        <p className="mb-0"><strong>Adresse:</strong> {currentContrat.entreprise_detail?.adresse}, {currentContrat.entreprise_detail?.code_postal} {currentContrat.entreprise_detail?.ville}</p>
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
                        <p className="mb-1"><strong>Type:</strong> {currentContrat.annonce_detail?.bien?.type_bien}</p>
                        <p className="mb-1"><strong>Surface:</strong> {currentContrat.annonce_detail?.bien?.surface} m²</p>
                        <p className="mb-1"><strong>Pièces:</strong> {currentContrat.annonce_detail?.bien?.nb_pieces}</p>
                        <p className="mb-1"><strong>Classe énergétique:</strong> {currentContrat.annonce_detail?.bien?.classe_energetique}</p>
                        <p className="mb-1"><strong>Adresse:</strong> {currentContrat.annonce_detail?.bien?.adresse?.adresse_immobilier}, {currentContrat.annonce_detail?.bien?.adresse?.code_postal} {currentContrat.annonce_detail?.bien?.adresse?.ville}</p>
                      </div>
                    </div>

                    <div className="card">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">
                          <FileText size={16} className="me-2" />
                          Détails du contrat
                        </h6>
                      </div>
                      <div className="card-body">
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Type de contrat:</strong></span>
                          <span className={`badge ${
                            currentContrat.type_contrat === 'location' ? 'bg-info' : 'bg-primary'
                          }`}>
                            {currentContrat.type_contrat}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Montant:</strong></span>
                          <span className="text-primary"><Euro size={14} className="me-1" />{currentContrat.montant}</span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Statut:</strong></span>
                          <span className={`badge ${
                            currentContrat.statut === 'signé' ? 'bg-success' : 
                            currentContrat.statut === 'en_attente_signature' ? 'bg-warning' : 'bg-secondary'
                          }`}>
                            {currentContrat.statut}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Date de début:</strong></span>
                          <span>{currentContrat.date_debut}</span>
                        </div>
                        {currentContrat.date_fin && (
                          <div className="d-flex justify-content-between mb-2">
                            <span><strong>Date de fin:</strong></span>
                            <span>{currentContrat.date_fin}</span>
                          </div>
                        )}
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Signature entreprise:</strong></span>
                          <span>{currentContrat.signature_entreprise || 'Non signé'}</span>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <span><strong>Signature client:</strong></span>
                          <span>{currentContrat.signature_client || 'En attente'}</span>
                        </div>
                        {currentContrat.signe_le && (
                          <div className="d-flex justify-content-between">
                            <span><strong>Signé le:</strong></span>
                            <span>{new Date(currentContrat.signe_le).toLocaleDateString()}</span>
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
        <h2 className="mb-0">Gestion des Contrats</h2>
        <button 
          className="btn btn-outline-primary"
          onClick={fetchContrats}
        >
          Actualiser
        </button>
      </div>

      <div className="card shadow-sm" style={{ maxWidth: '1200px' }}>
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Liste des contrats</h5>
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
          {contrats.length === 0 ? (
            <div className="text-center py-5">
              <FileText size={48} className="text-muted mb-3" />
              <p className="text-muted">Aucun contrat trouvé</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Référence</th>
                    <th>Type</th>
                    <th>Client</th>
                    <th>Montant</th>
                    <th>Statut</th>
                    <th>Date signature</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contrats.map(contrat => (
                    <tr key={contrat.id}>
                      <td>
                        <span className="text-muted">CONTRAT-{contrat.id}</span>
                      </td>
                      <td>
                        <span className={`badge ${
                          contrat.type_contrat === 'location' ? 'bg-info' : 'bg-primary'
                        }`}>
                          {contrat.type_contrat}
                        </span>
                      </td>
                      <td>
                        {contrat.client_detail ? (
                          <div className="d-flex align-items-center">
                            <User size={16} className="text-muted me-2" />
                            {contrat.client_detail.prenom} {contrat.client_detail.nom}
                          </div>
                        ) : (
                          <span className="text-muted">Client #{contrat.client}</span>
                        )}
                      </td>
                      <td>
                        <span className="fw-medium">{contrat.montant} €</span>
                      </td>
                      <td>
                        <span className={`badge ${
                          contrat.statut === 'signé' ? 'bg-success' : 
                          contrat.statut === 'en_attente_signature' ? 'bg-warning' : 'bg-secondary'
                        }`}>
                          {contrat.statut}
                        </span>
                      </td>
                      <td>
                        {contrat.signe_le ? (
                          <div className="d-flex align-items-center">
                            <Calendar size={16} className="text-muted me-2" />
                            {new Date(contrat.signe_le).toLocaleDateString('fr-FR')}
                          </div>
                        ) : (
                          <span className="text-muted">Non signé</span>
                        )}
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => showDetails(contrat)}
                          title="Voir les détails"
                        >
                          <Eye size={14} />
                        </button>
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
            Total: {contrats.length} contrat(s) • 
            Signés: {contrats.filter(c => c.statut === 'signé').length} • 
            En attente signature: {contrats.filter(c => c.statut === 'en_attente_signature').length}
          </small>
        </div>
      </div>
    </div>
  );
};

export default ContratManager;