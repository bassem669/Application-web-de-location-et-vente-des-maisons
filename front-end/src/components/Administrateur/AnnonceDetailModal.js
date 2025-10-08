import React from 'react';
import { 
  MapPin,
  Ruler,
  Bed,
  Euro,
  Building,
  Image
} from 'lucide-react';
const AnnonceDetailModal = ({ annonce, onClose }) => {
    if (!annonce) return null;
    
    return (
      <div className="modal fade show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Détails de l'annonce</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <div className="row">
                <div className="col-md-6">
                  <h4>{annonce.titre}</h4>
                  <p className="text-muted">{annonce.description}</p>
                  
                  <div className="mb-3">
                    <h6>Informations générales</h6>
                    <div className="d-flex flex-wrap gap-3">
                      <div className="d-flex align-items-center">
                        <Ruler size={16} className="me-2 text-primary" />
                        <span>{annonce.bien?.surface} m²</span>
                      </div>
                      <div className="d-flex align-items-center">
                        <Bed size={16} className="me-2 text-primary" />
                        <span>{annonce.bien?.nb_pieces} pièces</span>
                      </div>
                      <div className="d-flex align-items-center">
                        <Building size={16} className="me-2 text-primary" />
                        <span>{annonce.bien?.type_bien}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <h6>Adresse</h6>
                    <div className="d-flex align-items-center">
                      <MapPin size={16} className="me-2 text-danger" />
                      <span>
                        {annonce.bien?.adresse?.adresse_immobilier}, 
                        {annonce.bien?.adresse?.code_postal} {annonce.bien?.adresse?.ville}, 
                        {annonce.bien?.adresse?.pays}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <h6>Caractéristiques</h6>
                    <div className="d-flex flex-wrap gap-2">
                      <span className="badge bg-light text-dark">
                        Classe énergétique: {annonce.bien?.classe_energetique}
                      </span>
                      <span className="badge bg-light text-dark">
                        Construit le: {new Date(annonce.bien?.date_construction).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="position-sticky" style={{top: '1rem'}}>
                    <div className="card bg-light">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h5 className="card-title mb-0">Prix</h5>
                          <span className="display-6 text-primary">
                            <Euro size={24} className="d-inline-block me-1" />
                            {annonce.bien?.prix.toLocaleString('fr-FR')}
                          </span>
                        </div>
                        
                        <div className="mb-3">
                          <h6>Statut de l'annonce</h6>
                          <span className={`badge ${
                            annonce.statut === 'active' ? 'bg-success' :
                            annonce.statut === 'en_attente' ? 'bg-warning' : 'bg-danger'
                          }`}>
                            {annonce.statut}
                          </span>
                        </div>
                        
                        <div className="mb-3">
                          <h6>Type de transaction</h6>
                          <span className="badge bg-info text-dark">{annonce.type_transaction}</span>
                        </div>
                        
                        <div className="mb-3">
                          <h6>Référence</h6>
                          <code>{annonce.bien?.reference}</code>
                        </div>
                        
                        <div className="mb-3">
                          <h6>Dates</h6>
                          <small className="text-muted">
                            Créée le: {new Date(annonce.cree_le).toLocaleDateString('fr-FR')}
                            <br />
                            Modifiée le: {new Date(annonce.maj_le).toLocaleDateString('fr-FR')}
                          </small>
                        </div>
                      </div>
                    </div>
                    
                    {annonce.bien?.photos && annonce.bien.photos.length > 0 && (
                      <div className="mt-3">
                        <h6>Photos</h6>
                        <div className="d-flex gap-2 flex-wrap">
                          {annonce.bien.photos.map(photo => (
                            <div key={photo.id} className="border rounded p-2 bg-white">
                              <div className="bg-secondary d-flex align-items-center justify-content-center" 
                                   style={{width: '80px', height: '60px'}}>
                                <img src={`http://localhost:8000${photo.url}`} height={50} width={50} className="text-white" />
                              </div>
                              <small className="d-block text-center mt-1">{photo.legende}</small>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

export default AnnonceDetailModal;