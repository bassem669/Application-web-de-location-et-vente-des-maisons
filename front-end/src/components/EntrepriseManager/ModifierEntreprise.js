import React, { useState, useEffect } from 'react';
import { Building, MapPin, Phone, Mail, Save, X, ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../NavBar';

const ModifierEntreprise = () => {
  const [entreprise, setEntreprise] = useState({
    nom_entreprise: '',
    adresse: '',
    code_postal: '',
    ville: '',
    email_contact: '',
    telephone: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({}); // État pour les erreurs de validation
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    fetchEntreprise();
  }, [id]);

  const fetchEntreprise = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/entreprise/${id}/`);
      const { nom_entreprise, adresse, code_postal, ville, email_contact, telephone } = response.data;
      setEntreprise({
        nom_entreprise,
        adresse,
        code_postal,
        ville,
        email_contact,
        telephone,
      });
    } catch (err) {
      setError("Erreur lors du chargement de l'entreprise");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fonctions de validation
  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'nom_entreprise':
        if (!value.trim()) error = 'Le nom de l\'entreprise est requis';
        else if (value.length < 2) error = 'Le nom doit contenir au moins 2 caractères';
        else if (value.length > 100) error = 'Le nom ne doit pas dépasser 100 caractères';
        break;
        
      case 'email_contact':
        if (!value.trim()) error = 'L\'email est requis';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Format d\'email invalide';
        break;
        
      case 'telephone':
        if (value && !/^[0-9+\s().-]{8,20}$/.test(value)) error = 'Format de téléphone invalide';
        break;
        
      case 'adresse':
        if (!value.trim()) error = 'L\'adresse est requise';
        else if (value.length < 5) error = 'L\'adresse doit contenir au moins 5 caractères';
        break;
        
      case 'code_postal':
        if (!value.trim()) error = 'Le code postal est requis';
        else if (!/^\d{5}$/.test(value)) error = 'Le code postal doit contenir 5 chiffres';
        break;
        
      case 'ville':
        if (!value.trim()) error = 'La ville est requise';
        else if (!/^[a-zA-ZÀ-ÿ\s\-']+$/.test(value)) error = 'La ville ne doit contenir que des lettres';
        break;
        
      default:
        break;
    }
    
    // Mise à jour des erreurs
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
    
    return error === '';
  };

  // Validation du formulaire complet
  const validateForm = () => {
    let isValid = true;
    
    isValid = validateField('nom_entreprise', entreprise.nom_entreprise) && isValid;
    isValid = validateField('email_contact', entreprise.email_contact) && isValid;
    isValid = validateField('telephone', entreprise.telephone) && isValid;
    isValid = validateField('adresse', entreprise.adresse) && isValid;
    isValid = validateField('code_postal', entreprise.code_postal) && isValid;
    isValid = validateField('ville', entreprise.ville) && isValid;
    
    return isValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEntreprise(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Validation en temps réel si le champ a déjà été touché
    if (errors[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Valider le formulaire avant soumission
    if (!validateForm()) {
      setError("Veuillez corriger les erreurs dans le formulaire");
      return;
    }
    
    setSaving(true);
    setError(null);

    try {
      await axios.put(`http://localhost:8000/EntrepriseManage/entreprise/${id}/`, entreprise);
      
      setSuccess(true);
      setTimeout(() => {
        navigate(`/entreprise-manager/`);
      }, 1500);
    } catch (err) {
      setError("Erreur lors de la mise à jour de l'entreprise");
      console.error(err);
    } finally {
      setSaving(false);
    }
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

  return (
    <>
      <Navbar />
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

          {/* En-tête */}
          <div className="row justify-content-center mb-2">
            <div className="col-lg-8">
              <div className="d-flex align-items-center mb-4">
                <div className="bg-primary p-3 rounded-circle me-3">
                  <Building size={32} className="text-white" />
                </div>
                <div>
                  <h1 className="h2 mb-0">Modifier l'entreprise</h1>
                  <p className="text-muted">Mettez à jour les informations de votre entreprise</p>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="alert alert-success" role="alert">
                  Entreprise mise à jour avec succès! Redirection...
                </div>
              )}
            </div>
          </div>

          {/* Formulaire */}
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="card shadow-sm" style={{ maxWidth: '1200px' }}>
                <div className="card-body p-4">
                  <form onSubmit={handleSubmit}>
                    {/* Informations de base */}
                    <h3 className="h5 mb-3">Informations de base</h3>
                    <div className="mb-3">
                      <label htmlFor="nom_entreprise" className="form-label">Nom de l'entreprise *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.nom_entreprise ? 'is-invalid' : ''}`}
                        id="nom_entreprise"
                        name="nom_entreprise"
                        value={entreprise.nom_entreprise}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        maxLength="100"
                      />
                      {errors.nom_entreprise && <div className="invalid-feedback">{errors.nom_entreprise}</div>}
                    </div>

                    <hr className="my-4" />

                    {/* Coordonnées */}
                    <h3 className="h5 mb-3">Coordonnées</h3>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="email_contact" className="form-label">Email de contact *</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <Mail size={16} />
                          </span>
                          <input
                            type="email"
                            className={`form-control ${errors.email_contact ? 'is-invalid' : ''}`}
                            id="email_contact"
                            name="email_contact"
                            value={entreprise.email_contact}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            required
                          />
                          {errors.email_contact && <div className="invalid-feedback">{errors.email_contact}</div>}
                        </div>
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="telephone" className="form-label">Téléphone</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <Phone size={16} />
                          </span>
                          <input
                            type="tel"
                            className={`form-control ${errors.telephone ? 'is-invalid' : ''}`}
                            id="telephone"
                            name="telephone"
                            value={entreprise.telephone}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Ex: 0123456789"
                            pattern="[0-9+\s().-]{10,20}"
                            title="Numéro de téléphone valide requis"
                          />
                          {errors.telephone && <div className="invalid-feedback">{errors.telephone}</div>}
                        </div>
                      </div>
                    </div>

                    <hr className="my-4" />

                    {/* Adresse */}
                    <h3 className="h5 mb-3">Adresse</h3>
                    <div className="mb-3">
                      <label htmlFor="adresse" className="form-label">Adresse *</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <MapPin size={16} />
                        </span>
                        <input
                          type="text"
                          className={`form-control ${errors.adresse ? 'is-invalid' : ''}`}
                          id="adresse"
                          name="adresse"
                          value={entreprise.adresse}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          required
                          minLength="5"
                        />
                        {errors.adresse && <div className="invalid-feedback">{errors.adresse}</div>}
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-4 mb-3">
                        <label htmlFor="code_postal" className="form-label">Code postal *</label>
                        <input
                          type="text"
                          className={`form-control ${errors.code_postal ? 'is-invalid' : ''}`}
                          id="code_postal"
                          name="code_postal"
                          value={entreprise.code_postal}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          required
                          pattern="[0-9]{5}"
                          title="5 chiffres requis"
                          maxLength="5"
                        />
                        {errors.code_postal && <div className="invalid-feedback">{errors.code_postal}</div>}
                      </div>
                      <div className="col-md-8 mb-3">
                        <label htmlFor="ville" className="form-label">Ville *</label>
                        <input
                          type="text"
                          className={`form-control ${errors.ville ? 'is-invalid' : ''}`}
                          id="ville"
                          name="ville"
                          value={entreprise.ville}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          required
                          pattern="[a-zA-ZÀ-ÿ\s\-']+"
                          title="Lettres, espaces, traits d'union et apostrophes seulement"
                        />
                        {errors.ville && <div className="invalid-feedback">{errors.ville}</div>}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                      <button
                        type="button"
                        className="btn btn-outline-secondary d-flex align-items-center"
                        onClick={() => navigate(-1)}
                      >
                        <X size={18} className="me-2" />
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary d-flex align-items-center"
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <div className="spinner-border spinner-border-sm me-2" role="status">
                              <span className="visually-hidden">Chargement...</span>
                            </div>
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <Save size={18} className="me-2" />
                            Enregistrer les modifications
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModifierEntreprise;