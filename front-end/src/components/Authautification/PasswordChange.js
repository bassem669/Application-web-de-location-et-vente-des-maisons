import React, { useState } from 'react';
import { Eye, EyeOff, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from './../NavBar';

const PasswordChange = () => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [touched, setTouched] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  });

  // Vérificateur de force du mot de passe
  const checkPasswordStrength = (password) => {
    let strength = 0;
    
    // Longueur minimale
    if (password.length >= 8) strength += 1;
    
    // Contient des lettres minuscules et majuscules
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 1;
    
    // Contient des chiffres
    if (/[0-9]/.test(password)) strength += 1;
    
    // Contient des caractères spéciaux
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    
    return strength;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Vérifier la force du mot de passe en temps réel
    if (name === 'newPassword') {
      setPasswordStrength(checkPasswordStrength(value));
    }

    // Marquer le champ comme touché
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  };

  // Messages d'erreur pour chaque champ
  const getFieldError = (fieldName, value) => {
    if (!touched[fieldName]) return null;

    switch (fieldName) {
      case 'currentPassword':
        if (!value) return 'Le mot de passe actuel est requis';
        if (value.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
        return null;
      
      case 'newPassword':
        if (!value) return 'Le nouveau mot de passe est requis';
        if (value.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
        if (passwordStrength < 2) return 'Le mot de passe est trop faible';
        return null;
      
      case 'confirmPassword':
        if (!value) return 'La confirmation du mot de passe est requise';
        if (value !== formData.newPassword) return 'Les mots de passe ne correspondent pas';
        return null;
      
      default:
        return null;
    }
  };

  // Indicateur visuel de force du mot de passe
  const PasswordStrengthIndicator = () => {
    if (!formData.newPassword) return null;

    const strengthLabels = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
    const strengthColors = ['danger', 'danger', 'warning', 'success', 'success'];
    
    return (
      <div className="mt-2">
        <div className="progress mb-2" style={{ height: '5px' }}>
          <div 
            className={`progress-bar bg-${strengthColors[passwordStrength]}`}
            role="progressbar" 
            style={{ width: `${(passwordStrength + 1) * 20}%` }}
            aria-valuenow={passwordStrength + 1} 
            aria-valuemin="0" 
            aria-valuemax="5"
          ></div>
        </div>
        <small className={`text-${strengthColors[passwordStrength]}`}>
          Force: {strengthLabels[passwordStrength]}
        </small>
        
        {formData.newPassword && passwordStrength < 2 && (
          <div className="mt-2">
            <small className="text-muted">
              <AlertCircle size={12} className="me-1" />
              Pour renforcer votre mot de passe:
            </small>
            <ul className="text-muted small ps-3 mb-0">
              {formData.newPassword.length < 8 && <li>Utilisez au moins 8 caractères</li>}
              {!/[a-z]/.test(formData.newPassword) || !/[A-Z]/.test(formData.newPassword) && 
                <li>Utilisez des lettres minuscules et majuscules</li>}
              {!/[0-9]/.test(formData.newPassword) && <li>Ajoutez des chiffres</li>}
              {!/[^A-Za-z0-9]/.test(formData.newPassword) && <li>Ajoutez des caractères spéciaux</li>}
            </ul>
          </div>
        )}
      </div>
    );
  };

  const isFormValid = () => {
    return (
      formData.currentPassword &&
      formData.newPassword &&
      formData.confirmPassword &&
      formData.newPassword.length >= 6 &&
      formData.newPassword === formData.confirmPassword &&
      passwordStrength >= 2
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Validation finale
    if (!isFormValid()) {
      setError("Veuillez corriger les erreurs dans le formulaire");
      setLoading(false);
      return;
    }

    try {
      const storedUser = sessionStorage.getItem("user");
      if (!storedUser) {
        setError("Utilisateur non connecté");
        setLoading(false);
        return;
      }

      const userData = JSON.parse(storedUser);
      
      const response = await axios.put(
        `http://localhost:8000/change-password/`,
        {
          id: userData.id,
          current_password: formData.currentPassword,
          new_password: formData.newPassword
        }
      );

      if (response.data.success) {
        setSuccess("Mot de passe modifié avec succès!");
        setFormData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setTouched({
          currentPassword: false,
          newPassword: false,
          confirmPassword: false
        });
        setPasswordStrength(0);
      } else {
        setError(response.data.message || "Erreur lors de la modification du mot de passe");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la modification du mot de passe");
      console.error("Erreur détaillée:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white border-0">
                  <Link to="/profil" className="btn btn-sm btn-outline-secondary mb-3">
                    <ArrowLeft size={16} className="me-1" />
                    Retour au profil
                  </Link>
                  <h4 className="mb-0">Modifier le mot de passe</h4>
                </div>

                <div className="card-body">
                  {error && (
                    <div className="alert alert-danger d-flex align-items-center" role="alert">
                      <AlertCircle size={20} className="me-2" />
                      {error}
                    </div>
                  )}
                  
                  {success && (
                    <div className="alert alert-success d-flex align-items-center" role="alert">
                      <CheckCircle size={20} className="me-2" />
                      {success}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label htmlFor="currentPassword" className="form-label fw-semibold">
                        Mot de passe actuel
                      </label>
                      <div className="input-group">
                        <input
                          type={showCurrentPassword ? "text" : "password"}
                          className={`form-control ${getFieldError('currentPassword', formData.currentPassword) ? 'is-invalid' : ''}`}
                          id="currentPassword"
                          name="currentPassword"
                          value={formData.currentPassword}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        >
                          {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {getFieldError('currentPassword', formData.currentPassword) && (
                        <div className="invalid-feedback d-block">
                          {getFieldError('currentPassword', formData.currentPassword)}
                        </div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label htmlFor="newPassword" className="form-label fw-semibold">
                        Nouveau mot de passe
                      </label>
                      <div className="input-group">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          className={`form-control ${getFieldError('newPassword', formData.newPassword) ? 'is-invalid' : ''}`}
                          id="newPassword"
                          name="newPassword"
                          value={formData.newPassword}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                        >
                          {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      <PasswordStrengthIndicator />
                      {getFieldError('newPassword', formData.newPassword) && (
                        <div className="invalid-feedback d-block">
                          {getFieldError('newPassword', formData.newPassword)}
                        </div>
                      )}
                    </div>

                    <div className="mb-4">
                      <label htmlFor="confirmPassword" className="form-label fw-semibold">
                        Confirmer le nouveau mot de passe
                      </label>
                      <div className="input-group">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          className={`form-control ${getFieldError('confirmPassword', formData.confirmPassword) ? 'is-invalid' : ''}`}
                          id="confirmPassword"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {getFieldError('confirmPassword', formData.confirmPassword) && (
                        <div className="invalid-feedback d-block">
                          {getFieldError('confirmPassword', formData.confirmPassword)}
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary w-100"
                      disabled={loading || !isFormValid()}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Modification en cours...
                        </>
                      ) : (
                        "Modifier le mot de passe"
                      )}
                    </button>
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

export default PasswordChange;