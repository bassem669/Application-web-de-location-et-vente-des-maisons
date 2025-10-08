import React from 'react';
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Shield,
  Edit,
  Save
} from 'lucide-react';

const UserDetailModal = ({ user, onClose }) => {

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title d-flex align-items-center">
              <User size={24} className="me-2" />
              Détails de l'utilisateur
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          
          <div className="modal-body">
            <div className="row">
              <div className="col-md-4 text-center mb-4">
                <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center mx-auto"
                     style={{width: '100px', height: '100px'}}>
                  <User size={48} className="text-white" />
                </div>
                <h4 className="mt-3">{user.prenom} {user.nom}</h4>
                <div className="d-flex justify-content-center mt-2">
                  {user.roles && user.roles.map(role => (
                    <span key={role} className="badge bg-secondary me-1">
                      {role}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="col-md-8">
                <div className="row mb-3">
                  <div className="col-sm-6">
                    <label className="form-label fw-bold">Nom</label>
                      <p className="form-control-plaintext">{user.nom}</p>
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label fw-bold">Prénom</label>
                      <p className="form-control-plaintext">{user.prenom}</p>
                  </div>
                </div>
                
                <div className="mb-3">
                  <label className="form-label fw-bold d-flex align-items-center">
                    <Mail size={16} className="me-2" />
                    Email
                  </label>
                    <p className="form-control-plaintext">{user.email}</p>
                </div>
                
                <div className="mb-3">
                  <label className="form-label fw-bold d-flex align-items-center">
                    <Phone size={16} className="me-2" />
                    Téléphone
                  </label>
                    <p className="form-control-plaintext">{user.telephone}</p>
                </div>
                
                <div className="mb-3">
                  <label className="form-label fw-bold d-flex align-items-center">
                    <MapPin size={16} className="me-2" />
                    Adresse
                  </label>
                    <p className="form-control-plaintext">{user.adresse}</p>
                </div>
                
                <div className="row mb-3">
                  <div className="col-sm-6">
                    <label className="form-label fw-bold d-flex align-items-center">
                      <Calendar size={16} className="me-2" />
                      Date de naissance
                    </label>
                      <p className="form-control-plaintext">
                        {user.date_naissance ? formatDate(user.date_naissance) : 'Non renseignée'}
                      </p>
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label fw-bold">Niveau</label>
                    <p className="form-control-plaintext">{user.niveau || 'Non spécifié'}</p>
                  </div>
                </div>
                
                <div className="mb-3">
                  <label className="form-label fw-bold d-flex align-items-center">
                    <Shield size={16} className="me-2" />
                    Rôles
                  </label>
                    <div>
                      {user.roles && user.roles.map(role => (
                        <span key={role} className="badge bg-secondary me-1">
                          {role}
                        </span>
                      ))}
                    </div>
                </div>
                
                <div className="row">
                  <div className="col-sm-6">
                    <label className="form-label fw-bold">Inscrit le</label>
                    <p className="form-control-plaintext">{formatDate(user.cree_le)}</p>
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label fw-bold">Dernière modification</label>
                    <p className="form-control-plaintext">{formatDate(user.maj_le)}</p>
                  </div>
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

export default UserDetailModal;