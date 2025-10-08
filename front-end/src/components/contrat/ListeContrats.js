import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Navbar from '../NavBar';

function ListeContrats() {
  const [contrats, setContrats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("tous");
  
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const fetchContrats = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      
      // Remplacez par votre endpoint API pour les contrats
      const response = await axios.get("http://localhost:8000/contrats/", {
        params: { client: user.id }
      });

      setContrats(response.data);
    } catch (error) {
      console.error("Erreur chargement contrats :", error.response?.data || error);
      setError("Erreur lors du chargement des contrats. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContrats();
  }, []);

  // Filtrer les contrats selon le statut sélectionné
  const filteredContrats = filter === "tous" 
    ? contrats 
    : contrats.filter(c => c.statut === filter);

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return "Non spécifié";
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour déterminer la classe CSS selon le statut
  const getStatusBadgeClass = (statut) => {
    switch(statut) {
      case 'signé':
        return 'success';
      case 'refusé':
        return 'danger';
      case 'en_preparation':
        return 'warning';
      case 'en_attente_signature':
        return 'info';
      default:
        return 'secondary';
    }
  };

  // Obtenir l'icône selon le type de contrat
  const getContractIcon = (type) => {
    switch(type) {
      case 'vente':
        return 'bi-cart-check';
      case 'location':
        return 'bi-house-check';
      case 'estimation':
        return 'bi-graph-up-arrow';
      default:
        return 'bi-file-earmark-text';
    }
  };

  // Formater un montant en euros
  const formatMontant = (montant) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(montant);
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1>
            <i className="bi bi-file-earmark-text me-2"></i>
            Mes contrats
          </h1>
        </div>

        {/* Filtres de statut */}
        <div className="card mb-4">
          <div className="card-body py-3">
            <div className="d-flex align-items-center">
              <span className="me-3 fw-medium">Filtrer par statut :</span>
              <div className="btn-group" role="group">
                <button 
                  type="button" 
                  className={`btn btn-outline-primary ${filter === "tous" ? "active" : ""}`}
                  onClick={() => setFilter("tous")}
                >
                  Tous
                </button>
                <button 
                  type="button" 
                  className={`btn btn-outline-warning ${filter === "en_attente_signature" ? "active" : ""}`}
                  onClick={() => setFilter("en_attente_signature")}
                >
                  En attente signature
                </button>
                <button 
                  type="button" 
                  className={`btn btn-outline-success ${filter === "signé" ? "active" : ""}`}
                  onClick={() => setFilter("signé")}
                >
                  Signés
                </button>
                <button 
                  type="button" 
                  className={`btn btn-outline-danger ${filter === "refusé" ? "active" : ""}`}
                  onClick={() => setFilter("refusé")}
                >
                  Refusés
                </button>
              </div>
            </div>
          </div>
        </div>

        {loading && (
          <div className="d-flex justify-content-center my-5 py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
            <span className="ms-3">Chargement de vos contrats...</span>
          </div>
        )}

        {error && (
          <div className="alert alert-danger d-flex align-items-center" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
            <div>{error}</div>
            <button 
              className="btn btn-sm btn-outline-danger ms-3"
              onClick={fetchContrats}
            >
              Réessayer
            </button>
          </div>
        )}

        {!loading && !error && filteredContrats.length === 0 && (
          <div className="alert alert-info text-center py-4">
            <i className="bi bi-inbox fs-1 d-block mb-2"></i>
            <h5>Aucun contrat trouvé</h5>
            <p className="mb-0">
              {filter === "tous" 
                ? "Vous n'avez aucun contrat pour le moment." 
                : `Vous n'avez aucun contrat avec le statut "${filter}".`}
            </p>
            {filter !== "tous" && (
              <button 
                className="btn btn-sm btn-outline-info mt-2"
                onClick={() => setFilter("tous")}
              >
                Voir tous les contrats
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredContrats.length > 0 && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <p className="text-muted mb-0">
                Affichage de {filteredContrats.length} contrat{filteredContrats.length > 1 ? 's' : ''}
                {filter !== "tous" && ` (filtrés par statut "${filter}")`}
              </p>
            </div>
            
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th scope="col">Référence</th>
                    <th scope="col">Type</th>
                    <th scope="col">Montant</th>
                    <th scope="col">Date début</th>
                    <th scope="col">Date fin</th>
                    <th scope="col">Statut</th>
                    <th scope="col" className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContrats.map((contrat) => (
                    <tr key={contrat.id}>
                      <td>
                        <strong>#{contrat.id}</strong>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <i className={`bi ${getContractIcon(contrat.type_contrat)} me-2`}></i>
                          {contrat.type_contrat}
                        </div>
                      </td>
                      <td>
                        {formatMontant(contrat.montant)}
                      </td>
                      <td>
                        {formatDate(contrat.date_debut)}
                      </td>
                      <td>
                        {formatDate(contrat.date_fin) || "Non spécifié"}
                      </td>
                      <td>
                        <span className={`badge bg-${getStatusBadgeClass(contrat.statut)}`}>
                          {contrat.statut.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="text-end">
                        <Link 
                          to={`/contrats/${contrat.id}`} 
                          className="btn btn-sm btn-outline-primary"
                          title="Voir les détails"
                        >
                          <i className="bi bi-eye me-1"></i>Détails
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default ListeContrats;