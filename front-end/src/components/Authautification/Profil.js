import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Edit,
  Save,
  X,
  Shield,
  FileText,
  MessageSquare,
  Heart
} from 'lucide-react';
import Navbar from './../NavBar';
import axios from 'axios';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  // Données modifiables
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    date_naissance: ''
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const storedUser = sessionStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          

          const response = await axios.get(`http://localhost:8000/user/${userData.id}/`);
          setUser(response.data);
          sessionStorage.setItem("user", JSON.stringify(response.data));
          setUser(userData);
          setFormData({
            nom: userData.nom,
            prenom: userData.prenom,
            email: userData.email,
            telephone: userData.telephone,
            adresse: userData.adresse,
            date_naissance: userData.date_naissance
          });
        }
      } catch (err) {
        setError("Erreur lors du chargement du profil");
        console.error("Erreur détaillée:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^(\+\d{1,3})?[\s-]?\(?\d{1,4}\)?[\s-]?\d{1,4}[\s-]?\d{1,9}$/;
    const nameRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/;
    
    // Validation du prénom
    if (!formData.prenom.trim()) {
      errors.prenom = "Le prénom est requis";
    } else if (!nameRegex.test(formData.prenom)) {
      errors.prenom = "Le prénom doit contenir entre 2 et 50 caractères alphabétiques";
    }
    
    // Validation du nom
    if (!formData.nom.trim()) {
      errors.nom = "Le nom est requis";
    } else if (!nameRegex.test(formData.nom)) {
      errors.nom = "Le nom doit contenir entre 2 et 50 caractères alphabétiques";
    }
    
    // Validation de l'email
    if (!formData.email.trim()) {
      errors.email = "L'email est requis";
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Veuillez entrer une adresse email valide";
    }
    
    // Validation du téléphone (optionnel mais doit être valide si fourni)
    if (formData.telephone && !phoneRegex.test(formData.telephone)) {
      errors.telephone = "Veuillez entrer un numéro de téléphone valide";
    }
    
    // Validation de la date de naissance (doit être dans le passé)
    if (formData.date_naissance) {
      const birthDate = new Date(formData.date_naissance);
      const today = new Date();
      
      if (birthDate > today) {
        errors.date_naissance = "La date de naissance ne peut pas être dans le futur";
      } else if (calculateAge(formData.date_naissance) < 13) {
        errors.date_naissance = "Vous devez avoir au moins 13 ans";
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Effacer l'erreur de validation pour ce champ lorsqu'il est modifié
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      setError("Veuillez corriger les erreurs dans le formulaire");
      return;
    }
    
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // Simulation de sauvegarde
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const handleUpdate = async () => {
        try {
          const response = await axios.put(
            `http://localhost:8000/utilisateurs/${user.id}/modifier/`,
            formData
          );
          console.log("Utilisateur modifié :", response.data);
        } catch (error) {
          console.error("Erreur modification utilisateur :", error.response?.data || error);
          throw error;
        }
      };

      await handleUpdate();
      
      // Mise à jour des données utilisateur
      const updatedUser = {
        ...user,
        ...formData
      };
      
      setUser(updatedUser);
      sessionStorage.setItem("user", JSON.stringify(updatedUser));
      setSuccess("Profil mis à jour avec succès!");
      setIsEditing(false);
    } catch (err) {
      setError("Erreur lors de la mise à jour du profil");
      console.error("Erreur détaillée:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      telephone: user.telephone,
      adresse: user.adresse,
      date_naissance: user.date_naissance
    });
    setIsEditing(false);
    setError(null);
    setValidationErrors({});
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  const calculateAge = (dateString) => {
    if (!dateString) return null;
    const birthDate = new Date(dateString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  if (loading) {
    return (
      <div className="min-vh-100 bg-light">
        <Navbar />
        <div className="container py-5">
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-vh-100 bg-light">
        <Navbar />
        <div className="container py-5">
          <div className="alert alert-warning text-center">
            Veuillez vous connecter pour accéder à votre profil.
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row">
            {/* Sidebar */}
            <div className="col-lg-3 mb-4">
              <div className="card shadow-sm border-0">
                <div className="card-body text-center">
                  <div className="position-relative d-inline-block mb-3">
                    <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
                         style={{width: '120px', height: '120px'}}>
                      <User size={48} className="text-white" />
                    </div>
                  </div>
                  
                  <h4 className="mb-1">{user.prenom} {user.nom}</h4>
                  <p className="text-muted mb-3">@{user.prenom.toLowerCase()}{user.nom.toLowerCase()}</p>
                  
                  <div className="badge bg-primary mb-3">
                    <Shield size={14} className="me-1" />
                    {user.roles && user.roles.length > 0 
                      ? user.roles.map(role => role.charAt(0).toUpperCase() + role.slice(1)).join(', ')
                      : 'Client'
                    }
                  </div>

                  <div className="d-grid gap-2 mt-4">
                    <Link to="/demandes" className="btn btn-outline-primary">
                      <FileText size={18} className="me-2" />
                      Mes demandes
                    </Link>
                    <Link to="/favoris" className="btn btn-outline-primary">
                      <Heart size={18} className="me-2" />
                      Mes favoris
                    </Link>
                    <Link to="/conversations" className="btn btn-outline-primary">
                      <MessageSquare size={18} className="me-2" />
                      Mes messages
                    </Link>
                  </div>
                </div>
              </div>

              {/* Statistiques */}
              <div className="card shadow-sm border-0 mt-4">
                <div className="card-body">
                  <h6 className="card-title mb-3">Statistiques</h6>
                   {user?.roles?.includes("client") && (
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Demandes</span>
                    <strong>{user.nb_demandes || 0}</strong>
                  </div>
                   )}
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Membre depuis</span>
                    <strong>{new Date(user.cree_le).toLocaleDateString('fr-FR')}</strong>
                  </div>
                  {user?.roles?.includes("admin") && (
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Niveau</span>
                    <strong>{user.niveau || 'Débutant'}</strong>
                  </div>
                  )}
                </div>
              </div>
            </div>

            {/* Contenu principal */}
            <div className="col-lg-9">
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center">
                  <h4 className="mb-0">Mon Profil</h4>
                  {!isEditing ? (
                    <button 
                      className="btn btn-primary"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit size={18} className="me-2" />
                      Modifier
                    </button>
                  ) : (
                    <div>
                      <button 
                        className="btn btn-outline-secondary me-2"
                        onClick={handleCancel}
                        disabled={saving}
                      >
                        <X size={18} className="me-2" />
                        Annuler
                      </button>
                      <button 
                        className="btn btn-primary"
                        onClick={handleSave}
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <Save size={18} className="me-2" />
                            Enregistrer
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div className="card-body">
                  {error && (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                  )}
                  
                  {success && (
                    <div className="alert alert-success" role="alert">
                      {success}
                    </div>
                  )}

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <User size={18} className="me-2 text-primary" />
                          Prénom
                        </label>
                        {isEditing ? (
                          <>
                            <input
                              type="text"
                              className={`form-control ${validationErrors.prenom ? 'is-invalid' : ''}`}
                              name="prenom"
                              value={formData.prenom}
                              onChange={handleInputChange}
                              required
                            />
                            {validationErrors.prenom && (
                              <div className="invalid-feedback">{validationErrors.prenom}</div>
                            )}
                          </>
                        ) : (
                          <p className="form-control-plaintext">{user.prenom}</p>
                        )}
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <User size={18} className="me-2 text-primary" />
                          Nom
                        </label>
                        {isEditing ? (
                          <>
                            <input
                              type="text"
                              className={`form-control ${validationErrors.nom ? 'is-invalid' : ''}`}
                              name="nom"
                              value={formData.nom}
                              onChange={handleInputChange}
                              required
                            />
                            {validationErrors.nom && (
                              <div className="invalid-feedback">{validationErrors.nom}</div>
                            )}
                          </>
                        ) : (
                          <p className="form-control-plaintext">{user.nom}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <Mail size={18} className="me-2 text-primary" />
                          Email
                        </label>
                        {isEditing ? (
                          <>
                            <input
                              type="email"
                              className={`form-control ${validationErrors.email ? 'is-invalid' : ''}`}
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              required
                            />
                            {validationErrors.email && (
                              <div className="invalid-feedback">{validationErrors.email}</div>
                            )}
                          </>
                        ) : (
                          <p className="form-control-plaintext">{user.email}</p>
                        )}
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <Phone size={18} className="me-2 text-primary" />
                          Téléphone
                        </label>
                        {isEditing ? (
                          <>
                            <input
                              type="tel"
                              className={`form-control ${validationErrors.telephone ? 'is-invalid' : ''}`}
                              name="telephone"
                              value={formData.telephone}
                              onChange={handleInputChange}
                              placeholder="Ex: 06 12 34 56 78 ou +33123456789"
                            />
                            {validationErrors.telephone && (
                              <div className="invalid-feedback">{validationErrors.telephone}</div>
                            )}
                          </>
                        ) : (
                          <p className="form-control-plaintext">{user.telephone}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      <MapPin size={18} className="me-2 text-primary" />
                      Adresse
                    </label>
                    {isEditing ? (
                      <textarea
                        className="form-control"
                        name="adresse"
                        value={formData.adresse}
                        onChange={handleInputChange}
                        rows="2"
                      />
                    ) : (
                      <p className="form-control-plaintext">{user.adresse || 'Non spécifiée'}</p>
                    )}
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <Calendar size={18} className="me-2 text-primary" />
                          Date de naissance
                        </label>
                        {isEditing ? (
                          <>
                            <input
                              type="date"
                              className={`form-control ${validationErrors.date_naissance ? 'is-invalid' : ''}`}
                              name="date_naissance"
                              value={formData.date_naissance}
                              onChange={handleInputChange}
                            />
                            {validationErrors.date_naissance && (
                              <div className="invalid-feedback">{validationErrors.date_naissance}</div>
                            )}
                          </>
                        ) : (
                          <div>
                            <p className="form-control-plaintext mb-1">
                              {formatDate(user.date_naissance)}
                            </p>
                            {user.date_naissance && (
                              <small className="text-muted">
                                {calculateAge(user.date_naissance)} ans
                              </small>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <Shield size={18} className="me-2 text-primary" />
                          Rôle
                        </label>
                        <p className="form-control-plaintext">
                          {user.roles && user.roles.length > 0 
                            ? user.roles.map(role => role.charAt(0).toUpperCase() + role.slice(1)).join(', ')
                            : 'Client'
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          📅 Date d'inscription
                        </label>
                        <p className="form-control-plaintext">
                          {new Date(user.cree_le).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          🔄 Dernière mise à jour
                        </label>
                        <p className="form-control-plaintext">
                          {new Date(user.maj_le).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section de sécurité */}
              <div className="card shadow-sm border-0 mt-4">
                <div className="card-header bg-white border-0">
                  <h5 className="mb-0">Sécurité du compte</h5>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <h6 className="mb-1">Mot de passe</h6>
                    </div>
                    <Link to="/changer-mot-de-passe" className="btn btn-outline-primary">
                      Modifier le mot de passe
                    </Link>
                  </div>
                  
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserProfile;