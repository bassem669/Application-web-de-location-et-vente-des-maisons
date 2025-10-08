import React, { useState } from 'react';
import { BarChart3, Home, Calculator, ArrowLeft } from "lucide-react";
import Navbar from "./NavBar";
import Footer from "./Footer";
import { Link } from 'react-router-dom';
import './../App.css';

const PredictionImmobilier = () => {
  const [ typeTransaction, setTypeTransaction ] = useState("")
  const [formData, setFormData] = useState({
    surface: '',
    nb_pieces: '',
    type_bien: '',
    classe_energetique: '',
    date_construction: '',
    ville: ''
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChangeTypeTransaction = (e) => {
    setTypeTransaction(e.target.value);
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {      
      const response = await fetch(`http://localhost:8000/predict-bien/?type_transaction=${typeTransaction}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erreur API: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      setPrediction(data.prix_estime);
    } catch (err) {
      setError(err.message);
      console.error("Erreur détaillée:", err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      surface: '',
      nb_pieces: '',
      type_bien: '',
      classe_energetique: '',
      date_construction: '',
      ville: ''
    });
    setPrediction(null);
    setError(null);
  };

  // Fonction pour déterminer l'unité d'affichage selon le type de transaction
  const getPriceUnit = () => {
    if (!typeTransaction) return '€';
    return typeTransaction === 'location' ? '€/mois' : '€';
  };

  // Fonction pour formater le prix selon le type de transaction
  const formatPrice = (price) => {
    const formattedPrice = new Intl.NumberFormat('fr-FR').format(price);
    return `${formattedPrice} ${getPriceUnit()}`;
  };

  return (
    <>
      <Navbar />
      
      <main className="container py-5">
        {/* En-tête */}
        <div className="row mb-5">
          <div className="col-12">
            <Link to="/" className="btn btn-outline-primary mb-3 d-inline-flex align-items-center">
              <ArrowLeft size={18} className="me-2" />
              Retour à l'accueil
            </Link>
            <div className="d-flex align-items-center mb-3">
              <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                <Calculator size={32} className="text-primary" />
              </div>
              <div>
                <h1 className="h3 mb-0">Estimation de prix immobilier</h1>
                <p className="text-muted">Obtenez une estimation instantanée de votre bien</p>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          {/* Formulaire */}
          <div className="col-lg-6 mb-5 mb-lg-0">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-light py-3">
                <h2 className="h5 mb-0">Caractéristiques du bien</h2>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="surface" className="form-label">Surface (m²) *</label>
                      <input
                        type="number"
                        className="form-control"
                        id="surface"
                        name="surface"
                        value={formData.surface}
                        onChange={handleChange}
                        min="1"
                        required
                      />
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label htmlFor="nb_pieces" className="form-label">Nombre de pièces *</label>
                      <input
                        type="number"
                        className="form-control"
                        id="nb_pieces"
                        name="nb_pieces"
                        value={formData.nb_pieces}
                        onChange={handleChange}
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="type_bien" className="form-label">Type de bien *</label>
                      <select
                        className="form-select"
                        id="type_bien"
                        name="type_bien"
                        value={formData.type_bien}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Sélectionnez un type</option>
                        <option value="appartement">Appartement</option>
                        <option value="maison">Maison</option>
                        <option value="terrain">Terrain</option>
                        <option value="commerce">Local commercial</option>
                      </select>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label htmlFor="classe_energetique" className="form-label">Classe énergétique *</label>
                      <select
                        className="form-select"
                        id="classe_energetique"
                        name="classe_energetique"
                        value={formData.classe_energetique}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Sélectionnez une classe</option>
                        <option value="A">A (Très économe)</option>
                        <option value="B">B (Économe)</option>
                        <option value="C">C (Assez économe)</option>
                        <option value="D">D (Moyenne)</option>
                      </select>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="date_construction" className="form-label">Année de construction *</label>
                      <input
                        type="number"
                        className="form-control"
                        id="date_construction"
                        name="date_construction"
                        value={formData.date_construction}
                        onChange={handleChange}
                        min="1800"
                        max={new Date().getFullYear()}
                        required
                      />
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label htmlFor="type_transaction" className="form-label">Type de transaction *</label>
                      <select
                        className="form-select"
                        id="type_transaction"
                        name="type_transaction"
                        value={typeTransaction}
                        onChange={handleChangeTypeTransaction}
                        required
                      >
                        <option value="">Sélectionnez un type</option>
                        <option value="vente">Vente</option>
                        <option value="location">Location</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="ville" className="form-label">Ville *</label>
                    <input
                      type="text"
                      className="form-control"
                      id="ville"
                      name="ville"
                      value={formData.ville}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="d-flex gap-2">
                    <button 
                      type="submit" 
                      className="btn btn-primary flex-grow-1 py-2"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Calcul en cours...
                        </>
                      ) : (
                        <>
                          <BarChart3 size={18} className="me-2" />
                          Estimer le prix
                        </>
                      )}
                    </button>
                    
                    <button 
                      type="button" 
                      className="btn btn-outline-secondary"
                      onClick={resetForm}
                    >
                      Réinitialiser
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="alert alert-info mt-4" role="alert">
              <strong>Note importante :</strong> Cette estimation est générée par un algorithme et 
              est fournie à titre indicatif uniquement. Pour une évaluation précise, nous vous 
              recommandons de consulter un expert immobilier.
            </div>
          </div>

          {/* Résultats */}
          <div className="col-lg-6">
            <div className="sticky-top" style={{top: '20px'}}>
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-light py-3">
                  <h2 className="h5 mb-0">Résultat de l'estimation</h2>
                </div>
                <div className="card-body">
                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary mb-3" role="status">
                        <span className="visually-hidden">Chargement...</span>
                      </div>
                      <p>Calcul de l'estimation en cours...</p>
                    </div>
                  ) : error ? (
                    <div className="alert alert-danger" role="alert">
                      <strong>Erreur :</strong> {error}
                    </div>
                  ) : prediction ? (
                    <>
                      <div className="text-center mb-4">
                        <div className="display-4 fw-bold text-primary mb-2">
                          {formatPrice(prediction)}
                        </div>
                        <p className="text-muted">
                          Prix estimé {typeTransaction === 'location' ? 'de location mensuel' : 'de vente'}
                        </p>
                      </div>
                      
                      <div className="border-top pt-4">
                        <h3 className="h6 mb-3">Détails des caractéristiques:</h3>
                        <div className="row">
                          <div className="col-6 mb-2">
                            <small className="text-muted">Surface</small>
                            <div className="fw-medium">{formData.surface} m²</div>
                          </div>
                          <div className="col-6 mb-2">
                            <small className="text-muted">Pièces</small>
                            <div className="fw-medium">{formData.nb_pieces}</div>
                          </div>
                          <div className="col-6 mb-2">
                            <small className="text-muted">Type de bien</small>
                            <div className="fw-medium text-capitalize">{formData.type_bien}</div>
                          </div>
                          <div className="col-6 mb-2">
                            <small className="text-muted">Classe énergétique</small>
                            <div className="fw-medium">{formData.classe_energetique}</div>
                          </div>
                          <div className="col-6 mb-2">
                            <small className="text-muted">Construction</small>
                            <div className="fw-medium">{formData.date_construction}</div>
                          </div>
                          <div className="col-6 mb-2">
                            <small className="text-muted">Transaction</small>
                            <div className="fw-medium text-capitalize">{typeTransaction}</div>
                          </div>
                          <div className="col-12 mb-2">
                            <small className="text-muted">Ville</small>
                            <div className="fw-medium text-capitalize">{formData.ville}</div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-5 text-muted">
                      <Home size={48} className="mb-3 opacity-25" />
                      <p>Renseignez les caractéristiques du bien pour obtenir une estimation de prix.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Informations supplémentaires */}
              <div className="card border-0 shadow-sm mt-4">
                <div className="card-body">
                  <h3 className="h6 mb-3">Comment fonctionne l'estimation?</h3>
                  <ul className="list-unstyled small mb-0">
                    <li className="mb-2">✓ Basée sur des milliers de données immobilières</li>
                    <li className="mb-2">✓ Prend en compte les tendances du marché local</li>
                    <li className="mb-2">✓ Actualisée en temps réel</li>
                    <li>✓ Algorithmes certifiés par des experts</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  );
};

export default PredictionImmobilier;