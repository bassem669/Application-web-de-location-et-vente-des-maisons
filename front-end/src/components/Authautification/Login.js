import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import Navbar from '../NavBar';
import axios from 'axios'; // Make sure to install axios: npm install axios

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    mot_de_passe: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Les coordonnées saisies sont incorrectes. Veuillez vérifier et réessayer.';
    }
    
    if (!formData.mot_de_passe) {
      newErrors.mot_de_passe = 'Le mot de passe est requis';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

    const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // API call to Django backend
      const response = await axios.post('http://localhost:8000/login/', {
        user: {
          email: formData.email,
          password: formData.mot_de_passe
        }
      });

      
      // Vérifier que les données utilisateur sont valides
      if (response.data && response.data.id) {
        sessionStorage.setItem("user", JSON.stringify(response.data));
        sessionStorage.setItem('isAuthenticated', 'true');
        sessionStorage.setItem('authTimestamp', Date.now().toString());
        
        // Redirect to home page
        navigate('/');
      } else {
        throw new Error('Données utilisateur invalides reçues du serveur');
      }
      
    } catch (error) {
      if (error.response) {
        const errorMessage = 'Les coordonnées saisies sont incorrectes. Veuillez vérifier et réessayer.';
        setErrors({ general: errorMessage });
      } else if (error.request) {
        setErrors({ general: 'Impossible de se connecter au serveur' });
      } else {
        setErrors({ general: error.message || 'Une erreur est survenue' });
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
            <div className="col-md-6 col-lg-5">
              <div className="card shadow-lg border-0 rounded-3">
                <div className="card-body p-5">
                  <div className="text-center mb-4">
                    <div className="bg-primary bg-gradient p-3 rounded-circle d-inline-flex mb-3">
                      <LogIn size={32} className="text-white" />
                    </div>
                    <h2 className="fw-bold">Connexion</h2>
                    <p className="text-muted">Connectez-vous à votre compte</p>
                  </div>

                  {errors.general && (
                    <div className="alert alert-danger" role="alert">
                      {errors.general}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label htmlFor="email" className="form-label">Email</label>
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

                    <div className="mb-4">
                      <label htmlFor="mot_de_passe" className="form-label">Mot de passe</label>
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
                    </div>

                    <div className="d-grid mb-3">
                      <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Connexion...
                          </>
                        ) : (
                          'Se connecter'
                        )}
                      </button>
                    </div>

                    <div className="text-center">
                      <p className="mb-0">
                        Vous n'avez pas de compte?{' '}
                        <Link to="/register" className="text-decoration-none">
                          S'inscrire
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

export default Login;