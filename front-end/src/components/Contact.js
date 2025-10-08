import React, { useState } from 'react';
import Navbar from './NavBar';
import { Mail, Phone, MapPin, Send, Clock, MessageSquare } from 'lucide-react';
import Footer from './Footer';

const Contact = () => {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    sujet: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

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
    
    if (!formData.nom) newErrors.nom = 'Le nom est requis';
    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'L\'email est invalide';
    }
    if (!formData.sujet) newErrors.sujet = 'Le sujet est requis';
    if (!formData.message) newErrors.message = 'Le message est requis';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsSubmitted(true);
      setFormData({ nom: '', email: '', sujet: '', message: '' });
    } catch (error) {
      setErrors({ general: 'Une erreur est survenue lors de l\'envoi du message' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-light min-vh-100">
        <div className="bg-primary text-white py-5">
          <div className="container">
            <div className="row justify-content-center text-center">
              <div className="col-lg-8">
                <h1 className="display-5 fw-bold mb-3">Contactez-nous</h1>
                <p className="lead mb-0">
                  Nous sommes là pour répondre à toutes vos questions
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container py-5">
          <div className="row g-5">
            <div className="col-lg-4">
              <div className="sticky-top" style={{top: '100px'}}>
                <h2 className="h3 mb-4">Nos coordonnées</h2>
                
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body">
                    <div className="d-flex align-items-start mb-3">
                      <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                        <Phone size={24} className="text-primary" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">Téléphone</h6>
                        <p className="text-muted mb-0">+33 1 23 45 67 89</p>
                        <p className="text-muted mb-0">+33 6 12 34 56 78</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body">
                    <div className="d-flex align-items-start mb-3">
                      <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                        <Mail size={24} className="text-primary" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">Email</h6>
                        <p className="text-muted mb-0">contact@immoplus.fr</p>
                        <p className="text-muted mb-0">support@immoplus.fr</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body">
                    <div className="d-flex align-items-start mb-3">
                      <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                        <MapPin size={24} className="text-primary" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">Adresse</h6>
                        <p className="text-muted mb-0">123 Avenue de l'Immobilier</p>
                        <p className="text-muted mb-0">75001 Paris, France</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="d-flex align-items-start">
                      <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                        <Clock size={24} className="text-primary" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">Horaires</h6>
                        <p className="text-muted mb-0">Lun-Ven: 9h-18h</p>
                        <p className="text-muted mb-0">Sam: 10h-16h</p>
                        <p className="text-muted mb-0">Dim: Fermé</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="card border-0 shadow">
                <div className="card-body p-4 p-md-5">
                  <div className="text-center mb-4">
                    <div className="bg-primary bg-gradient p-3 rounded-circle d-inline-flex mb-3">
                      <MessageSquare size={32} className="text-white" />
                    </div>
                    <h2 className="fw-bold">Envoyez-nous un message</h2>
                    <p className="text-muted">
                      Remplissez le formulaire ci-dessous et nous vous répondrons dans les plus brefs délais
                    </p>
                  </div>

                  {isSubmitted && (
                    <div className="alert alert-success" role="alert">
                      <strong>Message envoyé avec succès !</strong>
                      <p className="mb-0">Nous vous répondrons dans les plus brefs délais.</p>
                    </div>
                  )}

                  {errors.general && (
                    <div className="alert alert-danger" role="alert">
                      {errors.general}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="nom" className="form-label fw-semibold">
                            Nom complet *
                          </label>
                          <input
                            type="text"
                            className={`form-control form-control-lg ${errors.nom ? 'is-invalid' : ''}`}
                            id="nom"
                            name="nom"
                            value={formData.nom}
                            onChange={handleChange}
                            placeholder="Votre nom complet"
                          />
                          {errors.nom && <div className="invalid-feedback">{errors.nom}</div>}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="email" className="form-label fw-semibold">
                            Adresse email *
                          </label>
                          <input
                            type="email"
                            className={`form-control form-control-lg ${errors.email ? 'is-invalid' : ''}`}
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="votre@email.com"
                          />
                          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                        </div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="sujet" className="form-label fw-semibold">
                        Sujet *
                      </label>
                      <select
                        className={`form-select form-select-lg ${errors.sujet ? 'is-invalid' : ''}`}
                        id="sujet"
                        name="sujet"
                        value={formData.sujet}
                        onChange={handleChange}
                      >
                        <option value="">Sélectionnez un sujet</option>
                        <option value="information">Demande d'information</option>
                        <option value="support">Support technique</option>
                        <option value="partenariat">Proposition de partenariat</option>
                        <option value="autre">Autre</option>
                      </select>
                      {errors.sujet && <div className="invalid-feedback">{errors.sujet}</div>}
                    </div>

                    <div className="mb-4">
                      <label htmlFor="message" className="form-label fw-semibold">
                        Message *
                      </label>
                      <textarea
                        className={`form-control form-control-lg ${errors.message ? 'is-invalid' : ''}`}
                        id="message"
                        name="message"
                        rows={6}
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Décrivez-nous votre demande..."
                        style={{ resize: 'none' }}
                      />
                      {errors.message && <div className="invalid-feedback">{errors.message}</div>}
                    </div>

                    <div className="d-grid">
                      <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Envoi en cours...
                          </>
                        ) : (
                          <>
                            <Send size={20} className="me-2" />
                            Envoyer le message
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

      <section className="py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Questions fréquentes</h2>
            <p className="text-muted">Trouvez rapidement des réponses à vos questions</p>
          </div>
          
          <div className="row">
            <div className="col-md-6">
              <div className="accordion" id="faqAccordion">
                <div className="accordion-item border-0 shadow-sm mb-3">
                  <h3 className="accordion-header">
                    <button
                      className="accordion-button collapsed fw-semibold"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#faq1"
                    >
                      Comment puis-je mettre mon bien en location ?
                    </button>
                  </h3>
                  <div id="faq1" className="accordion-collapse collapse" data-bs-parent="#faqAccordion">
                    <div className="accordion-body text-muted">
                      Pour mettre votre bien en location, créez un compte propriétaire, puis ajoutez votre annonce avec les photos et descriptions détaillées. Notre équipe validera votre annonce sous 24h.
                    </div>
                  </div>
                </div>

                <div className="accordion-item border-0 shadow-sm mb-3">
                  <h3 className="accordion-header">
                    <button
                      className="accordion-button collapsed fw-semibold"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#faq2"
                    >
                      Quels documents sont nécessaires pour une location ?
                    </button>
                  </h3>
                  <div id="faq2" className="accordion-collapse collapse" data-bs-parent="#faqAccordion">
                    <div className="accordion-body text-muted">
                      Généralement, vous aurez besoin de : pièce d'identité, justificatifs de revenus, avis d'imposition, et parfois une garantie. Les documents exacts varient selon le propriétaire.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="accordion" id="faqAccordion2">
                <div className="accordion-item border-0 shadow-sm mb-3">
                  <h3 className="accordion-header">
                    <button
                      className="accordion-button collapsed fw-semibold"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#faq3"
                    >
                      Comment contacter un propriétaire ?
                    </button>
                  </h3>
                  <div id="faq3" className="accordion-collapse collapse" data-bs-parent="#faqAccordion2">
                    <div className="accordion-body text-muted">
                      Vous pouvez contacter un propriétaire directement via le système de messagerie intégré sur chaque page d'annonce. Les coordonnées directes ne sont partagées qu'après accord mutuel.
                    </div>
                  </div>
                </div>

                <div className="accordion-item border-0 shadow-sm mb-3">
                  <h3 className="accordion-header">
                    <button
                      className="accordion-button collapsed fw-semibold"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#faq4"
                    >
                      Quelles sont vos frais d'agence ?
                    </button>
                  </h3>
                  <div id="faq4" className="accordion-collapse collapse" data-bs-parent="#faqAccordion2">
                    <div className="accordion-body text-muted">
                      Nos frais d'agence sont transparents : 5% du loyer annuel pour les propriétaires et aucun frais pour les locataires. Des packages premium sont disponibles avec des services supplémentaires.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Contact;