import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, Calendar, Building, MapPin, Mail, Phone, User } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Navbar from '../NavBar';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    // Données utilisateur
    nom: '',
    prenom: '',
    email: '',
    mot_de_passe: '',
    confirm_mot_de_passe: '',
    date_naissance: null,
    telephone: '',
    adresse: '',
    roles: ['client'], // Utiliser 'roles' au lieu de 'role' pour correspondre à l'API
  });
  
  const [formDataEntreprise, setFormDataEntreprise] = useState({
    // Données entreprise (seulement si entrepreneur)
    nom_entreprise: '',
    adresse_entreprise: '',
    code_postal_entreprise: '',
    ville_entreprise: '',
    email_contact_entreprise: '',
    telephone_entreprise: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Contrôles de saisie en temps réel
    let processedValue = value;
    
    if (name === 'nom' || name === 'prenom' || name === 'ville_entreprise') {
      // Validation des noms : seulement lettres, espaces, tirets et apostrophes
      processedValue = value.replace(/[^a-zA-ZÀ-ÿ\s\-']/g, '');
    } else if (name === 'telephone' || name === 'telephone_entreprise') {
      // Validation téléphone : seulement chiffres, espaces, +, - et ()
      processedValue = value.replace(/[^\d\s+\-()]/g, '');
    } else if (name === 'code_postal_entreprise') {
      // Validation code postal : seulement chiffres et lettres (pour codes internationaux)
      processedValue = value.replace(/[^a-zA-Z0-9]/g, '');
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleEntrepriseChange = (e) => {
    const { name, value } = e.target;
    
    // Contrôles de saisie en temps réel
    let processedValue = value;
    
    if (name === 'nom_entreprise') {
      // Validation nom entreprise : lettres, chiffres, espaces et caractères spéciaux basiques
      processedValue = value.replace(/[^a-zA-ZÀ-ÿ0-9\s\-'&.,]/g, '');
    } else if (name === 'ville_entreprise') {
      // Validation ville : seulement lettres, espaces, tirets et apostrophes
      processedValue = value.replace(/[^a-zA-ZÀ-ÿ\s\-']/g, '');
    } else if (name === 'telephone_entreprise') {
      // Validation téléphone : seulement chiffres, espaces, +, - et ()
      processedValue = value.replace(/[^\d\s+\-()]/g, '');
    } else if (name === 'code_postal_entreprise') {
      // Validation code postal : seulement chiffres et lettres
      processedValue = value.replace(/[^a-zA-Z0-9]/g, '');
    }
    
    setFormDataEntreprise(prev => ({
      ...prev,
      [name]: processedValue
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      date_naissance: date
    }));
    
    if (errors.date_naissance) {
      setErrors(prev => ({
        ...prev,
        date_naissance: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/;
    const phoneRegex = /^(\+\d{1,3})?[\s-]?\(?\d{1,4}\)?[\s-]?\d{1,4}[\s-]?\d{1,9}$/;
    const emailRegex = /^\S+@\S+\.\S+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
    const postalCodeRegex = /^[a-zA-Z0-9]{3,10}$/;
    
    // Validation des champs utilisateur
    if (!formData.nom.trim()) {
      newErrors.nom = 'Le nom est requis';
    } else if (!nameRegex.test(formData.nom)) {
      newErrors.nom = 'Le nom doit contenir entre 2 et 50 caractères alphabétiques';
    }
    
    if (!formData.prenom.trim()) {
      newErrors.prenom = 'Le prénom est requis';
    } else if (!nameRegex.test(formData.prenom)) {
      newErrors.prenom = 'Le prénom doit contenir entre 2 et 50 caractères alphabétiques';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'L\'email est invalide';
    }
    
    if (!formData.mot_de_passe) {
      newErrors.mot_de_passe = 'Le mot de passe est requis';
    } else if (formData.mot_de_passe.length < 6) {
      newErrors.mot_de_passe = 'Le mot de passe doit contenir au moins 6 caractères';
    } else if (!passwordRegex.test(formData.mot_de_passe)) {
      newErrors.mot_de_passe = 'Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial';
    }
    
    if (!formData.confirm_mot_de_passe) {
      newErrors.confirm_mot_de_passe = 'Veuillez confirmer votre mot de passe';
    } else if (formData.mot_de_passe !== formData.confirm_mot_de_passe) {
      newErrors.confirm_mot_de_passe = 'Les mots de passe ne correspondent pas';
    }
    
    if (!formData.date_naissance) {
      newErrors.date_naissance = 'La date de naissance est requise';
    } else {
      const today = new Date();
      const birthDate = new Date(formData.date_naissance);
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      
      if (age < 18) {
        newErrors.date_naissance = 'Vous devez avoir au moins 18 ans';
      } else if (age > 120) {
        newErrors.date_naissance = 'Veuillez vérifier votre date de naissance';
      }
    }
    
    if (!formData.telephone.trim()) {
      newErrors.telephone = 'Le téléphone est requis';
    } else if (!phoneRegex.test(formData.telephone)) {
      newErrors.telephone = 'Le numéro de téléphone est invalide';
    }
    
    if (!formData.adresse.trim()) {
      newErrors.adresse = 'L\'adresse est requise';
    } else if (formData.adresse.length < 5) {
      newErrors.adresse = 'L\'adresse doit contenir au moins 5 caractères';
    }
    
    // Validation des champs entreprise si l'utilisateur est entrepreneur
    if (formData.roles.includes('entrepreneur')) {
      if (!formDataEntreprise.nom_entreprise.trim()) {
        newErrors.nom_entreprise = 'Le nom de l\'entreprise est requis';
      } else if (formDataEntreprise.nom_entreprise.length < 2) {
        newErrors.nom_entreprise = 'Le nom de l\'entreprise doit contenir au moins 2 caractères';
      }
      
      if (!formDataEntreprise.adresse_entreprise.trim()) {
        newErrors.adresse_entreprise = 'L\'adresse de l\'entreprise est requise';
      } else if (formDataEntreprise.adresse_entreprise.length < 5) {
        newErrors.adresse_entreprise = 'L\'adresse doit contenir au moins 5 caractères';
      }
      
      if (!formDataEntreprise.code_postal_entreprise.trim()) {
        newErrors.code_postal_entreprise = 'Le code postal est requis';
      } else if (!postalCodeRegex.test(formDataEntreprise.code_postal_entreprise)) {
        newErrors.code_postal_entreprise = 'Le code postal est invalide';
      }
      
      if (!formDataEntreprise.ville_entreprise.trim()) {
        newErrors.ville_entreprise = 'La ville est requise';
      } else if (!nameRegex.test(formDataEntreprise.ville_entreprise)) {
        newErrors.ville_entreprise = 'Le nom de ville est invalide';
      }
      
      if (!formDataEntreprise.email_contact_entreprise.trim()) {
        newErrors.email_contact_entreprise = 'L\'email de contact est requis';
      } else if (!emailRegex.test(formDataEntreprise.email_contact_entreprise)) {
        newErrors.email_contact_entreprise = 'L\'email de contact est invalide';
      }
      
      if (!formDataEntreprise.telephone_entreprise.trim()) {
        newErrors.telephone_entreprise = 'Le téléphone de l\'entreprise est requis';
      } else if (!phoneRegex.test(formDataEntreprise.telephone_entreprise)) {
        newErrors.telephone_entreprise = 'Le numéro de téléphone est invalide';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createEntreprise = async (userId) => {
    try {
      const entrepriseData = {
        nom_entreprise: formDataEntreprise.nom_entreprise,
        adresse: formDataEntreprise.adresse_entreprise,
        code_postal: formDataEntreprise.code_postal_entreprise,
        ville: formDataEntreprise.ville_entreprise,
        email_contact: formDataEntreprise.email_contact_entreprise,
        telephone: formDataEntreprise.telephone_entreprise,
        entrepreneur_id: userId
      };
      
      const response = await axios.post('http://localhost:8000/EntrepriseManage/entreprise/', entrepriseData);
      return response.data;
    } catch (error) {
      console.error('Erreur création entreprise:', error);
      throw new Error('Erreur lors de la création de l\'entreprise');
    }
  };

  const handleRoleChange = (e) => {
    const role = e.target.value;
    if (role === 'entrepreneur') {
      setFormData(prev => ({
        ...prev,
        roles: ['entrepreneur']
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        roles: ['client']
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const userData = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        mot_de_passe: formData.mot_de_passe,
        date_naissance: formData.date_naissance ? formData.date_naissance.toISOString().split('T')[0] : null,
        telephone: formData.telephone,
        adresse: formData.adresse,
        roles: formData.roles
      };
      console.log(userData);
      const userResponse = await axios.post('http://localhost:8000/ajouter_user/', userData);
      console.log(userResponse.data);
      if (userResponse.status === 201) {
        const createdUser = userResponse.data;
        
        if (formData.roles.includes('entrepreneur')) {
          await createEntreprise(createdUser.id);
        }
        
        navigate('/login', { 
          state: { 
            message: 'Inscription réussie! Vous pouvez maintenant vous connecter.',
            messageType: 'success'
          }
        });
      }
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error);

      if (error.response && error.response.data) {
        if (typeof error.response.data === 'object') {
          const firstKey = Object.keys(error.response.data)[0];
          const firstError = error.response.data[firstKey];

          setErrors({ general: Array.isArray(firstError) ? firstError[0] : firstError });
        } else {
          setErrors({ general: error.response.data });
        }
      } else {
        setErrors({ 
          general: error.message || 'Une erreur est survenue lors de l\'inscription' 
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-10 col-lg-9">
              <div className="card shadow-lg border-0 rounded-3">
                <div className="card-body p-4 p-md-5">
                  <div className="text-center mb-4">
                    <div className="bg-primary bg-gradient p-3 rounded-circle d-inline-flex mb-3">
                      <UserPlus size={32} className="text-white" />
                    </div>
                    <h2 className="fw-bold">Inscription</h2>
                    <p className="text-muted">Créez votre compte</p>
                  </div>

                  {errors.general && (
                    <div className="alert alert-danger" role="alert">
                      {errors.general}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    {/* Informations personnelles */}
                    <div className="mb-4">
                      <h5 className="border-bottom pb-2 mb-3">
                        <User size={20} className="me-2" />
                        Informations personnelles
                      </h5>
                      <div className="row">
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label htmlFor="nom" className="form-label">Nom *</label>
                            <input
                              type="text"
                              className={`form-control ${errors.nom ? 'is-invalid' : ''}`}
                              id="nom"
                              name="nom"
                              value={formData.nom}
                              onChange={handleChange}
                              placeholder="Votre nom"
                              maxLength="50"
                            />
                            {errors.nom && <div className="invalid-feedback">{errors.nom}</div>}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label htmlFor="prenom" className="form-label">Prénom *</label>
                            <input
                              type="text"
                              className={`form-control ${errors.prenom ? 'is-invalid' : ''}`}
                              id="prenom"
                              name="prenom"
                              value={formData.prenom}
                              onChange={handleChange}
                              placeholder="Votre prénom"
                              maxLength="50"
                            />
                            {errors.prenom && <div className="invalid-feedback">{errors.prenom}</div>}
                          </div>
                        </div>
                      </div>

                      <div className="mb-3">
                        <label htmlFor="email" className="form-label">Email *</label>
                        <input
                          type="email"
                          className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="votre@email.com"
                        />
                        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                      </div>

                      <div className="row">
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label htmlFor="mot_de_passe" className="form-label">Mot de passe *</label>
                            <div className="input-group">
                              <input
                                type={showPassword ? "text" : "password"}
                                className={`form-control ${errors.mot_de_passe ? 'is-invalid' : ''}`}
                                id="mot_de_passe"
                                name="mot_de_passe"
                                value={formData.mot_de_passe}
                                onChange={handleChange}
                                placeholder="Votre mot de passe"
                              />
                              <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                              </button>
                              {errors.mot_de_passe && <div className="invalid-feedback">{errors.mot_de_passe}</div>}
                            </div>
                            <small className="form-text text-muted">
                              Minimum 6 caractères avec majuscule, minuscule, chiffre et caractère spécial
                            </small>
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label htmlFor="confirm_mot_de_passe" className="form-label">Confirmer le mot de passe *</label>
                            <div className="input-group">
                              <input
                                type={showConfirmPassword ? "text" : "password"}
                                className={`form-control ${errors.confirm_mot_de_passe ? 'is-invalid' : ''}`}
                                id="confirm_mot_de_passe"
                                name="confirm_mot_de_passe"
                                value={formData.confirm_mot_de_passe}
                                onChange={handleChange}
                                placeholder="Confirmer le mot de passe"
                              />
                              <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                              </button>
                              {errors.confirm_mot_de_passe && <div className="invalid-feedback">{errors.confirm_mot_de_passe}</div>}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label htmlFor="date_naissance" className="form-label">Date de naissance *</label>
                            <DatePicker
                              selected={formData.date_naissance}
                              onChange={handleDateChange}
                              dateFormat="dd/MM/yyyy"
                              showYearDropdown
                              scrollableYearDropdown
                              yearDropdownItemNumber={100}
                              placeholderText="JJ/MM/AAAA"
                              className={`form-control ${errors.date_naissance ? 'is-invalid' : ''}`}
                              id="date_naissance"
                              maxDate={new Date()}
                            />
                            {errors.date_naissance && <div className="invalid-feedback">{errors.date_naissance}</div>}
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="mb-3">
                            <label htmlFor="telephone" className="form-label">Téléphone *</label>
                            <input
                              type="tel"
                              className={`form-control ${errors.telephone ? 'is-invalid' : ''}`}
                              id="telephone"
                              name="telephone"
                              value={formData.telephone}
                              onChange={handleChange}
                              placeholder="Ex: 06 12 34 56 78"
                              maxLength="20"
                            />
                            {errors.telephone && <div className="invalid-feedback">{errors.telephone}</div>}
                          </div>
                        </div>
                      </div>

                      <div className="mb-3">
                        <label htmlFor="adresse" className="form-label">Adresse personnelle *</label>
                        <input
                          type="text"
                          className={`form-control ${errors.adresse ? 'is-invalid' : ''}`}
                          id="adresse"
                          name="adresse"
                          value={formData.adresse}
                          onChange={handleChange}
                          placeholder="Votre adresse complète"
                        />
                        {errors.adresse && <div className="invalid-feedback">{errors.adresse}</div>}
                      </div>

                      <div className="mb-4">
                        <label htmlFor="role" className="form-label">Je suis *</label>
                        <select
                          className="form-select"
                          id="role"
                          name="role"
                          value={formData.roles.includes('entrepreneur') ? 'entrepreneur' : 'client'}
                          onChange={handleRoleChange}
                        >
                          <option value="client">Client</option>
                          <option value="entrepreneur">Entrepreneur</option>
                        </select>
                      </div>
                    </div>

                    {/* Informations entreprise (seulement si entrepreneur) */}
                    {formData.roles.includes('entrepreneur') && (
                      <div className="mb-4">
                        <h5 className="border-bottom pb-2 mb-3">
                          <Building size={20} className="me-2" />
                          Informations de l'entreprise
                        </h5>
                        <div className="mb-3">
                          <label htmlFor="nom_entreprise" className="form-label">
                            <Building size={16} className="me-1" />
                            Nom de l'entreprise *
                          </label>
                          <input
                            type="text"
                            className={`form-control ${errors.nom_entreprise ? 'is-invalid' : ''}`}
                            id="nom_entreprise"
                            name="nom_entreprise"
                            value={formDataEntreprise.nom_entreprise}
                            onChange={handleEntrepriseChange}
                            placeholder="Nom de votre entreprise"
                            maxLength="100"
                          />
                          {errors.nom_entreprise && <div className="invalid-feedback">{errors.nom_entreprise}</div>}
                        </div>

                        <div className="row">
                          <div className="col-md-8">
                            <div className="mb-3">
                              <label htmlFor="adresse_entreprise" className="form-label">
                                <MapPin size={16} className="me-1" />
                                Adresse de l'entreprise *
                              </label>
                              <input
                                type="text"
                                className={`form-control ${errors.adresse_entreprise ? 'is-invalid' : ''}`}
                                id="adresse_entreprise"
                                name="adresse_entreprise"
                                value={formDataEntreprise.adresse_entreprise}
                                onChange={handleEntrepriseChange}
                                placeholder="Adresse de l'entreprise"
                              />
                              {errors.adresse_entreprise && <div className="invalid-feedback">{errors.adresse_entreprise}</div>}
                            </div>
                          </div>
                          <div className="col-md-4">
                            <div className="mb-3">
                              <label htmlFor="code_postal_entreprise" className="form-label">
                                Code postal *
                              </label>
                              <input
                                type="text"
                                className={`form-control ${errors.code_postal_entreprise ? 'is-invalid' : ''}`}
                                id="code_postal_entreprise"
                                name="code_postal_entreprise"
                                value={formDataEntreprise.code_postal_entreprise}
                                onChange={handleEntrepriseChange}
                                placeholder="Ex: 75000"
                                maxLength="10"
                              />
                              {errors.code_postal_entreprise && <div className="invalid-feedback">{errors.code_postal_entreprise}</div>}
                            </div>
                          </div>
                        </div>

                        <div className="mb-3">
                          <label htmlFor="ville_entreprise" className="form-label">
                            Ville *
                          </label>
                          <input
                            type="text"
                            className={`form-control ${errors.ville_entreprise ? 'is-invalid' : ''}`}
                            id="ville_entreprise"
                            name="ville_entreprise"
                            value={formDataEntreprise.ville_entreprise}
                            onChange={handleEntrepriseChange}
                            placeholder="Ville"
                            maxLength="50"
                          />
                          {errors.ville_entreprise && <div className="invalid-feedback">{errors.ville_entreprise}</div>}
                        </div>

                        <div className="row">
                          <div className="col-md-6">
                            <div className="mb-3">
                              <label htmlFor="email_contact_entreprise" className="form-label">
                                <Mail size={16} className="me-1" />
                                Email de contact *
                              </label>
                              <input
                                type="email"
                                className={`form-control ${errors.email_contact_entreprise ? 'is-invalid' : ''}`}
                                id="email_contact_entreprise"
                                name="email_contact_entreprise"
                                value={formDataEntreprise.email_contact_entreprise}
                                onChange={handleEntrepriseChange}
                                placeholder="contact@entreprise.com"
                              />
                              {errors.email_contact_entreprise && <div className="invalid-feedback">{errors.email_contact_entreprise}</div>}
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="mb-3">
                              <label htmlFor="telephone_entreprise" className="form-label">
                                <Phone size={16} className="me-1" />
                                Téléphone de l'entreprise *
                              </label>
                              <input
                                type="tel"
                                className={`form-control ${errors.telephone_entreprise ? 'is-invalid' : ''}`}
                                id="telephone_entreprise"
                                name="telephone_entreprise"
                                value={formDataEntreprise.telephone_entreprise}
                                onChange={handleEntrepriseChange}
                                placeholder="Ex: 01 23 45 67 89"
                                maxLength="20"
                              />
                              {errors.telephone_entreprise && <div className="invalid-feedback">{errors.telephone_entreprise}</div>}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="d-grid mb-3">
                      <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Inscription...
                          </>
                        ) : (
                          'S\'inscrire'
                        )}
                      </button>
                    </div>

                    <div className="text-center">
                      <p className="mb-0">
                        Vous avez déjà un compte?{' '}
                        <Link to="/login" className="text-decoration-none">
                          Se connecter
                        </Link>
                      </p>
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

export default Register;