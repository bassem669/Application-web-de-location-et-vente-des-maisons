import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Navbar from '../NavBar';

function DemandesList() {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("tous"); // Filtre pour les statuts
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const fetchDemandes = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      const response = await axios.get("http://localhost:8000/demandes/", {
        params: { client: user.id }
      });

      setDemandes(response.data);
    } catch (error) {
      console.error("Erreur chargement demandes :", error.response?.data || error);
      setError("Erreur lors du chargement des demandes. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDemandes();
  }, []);

  // Filtrer les demandes selon le statut sélectionné
  const filteredDemandes = filter === "tous" 
    ? demandes 
    : demandes.filter(d => d.statut === filter);

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Fonction pour déterminer la classe CSS selon le statut
  const getStatusBadgeClass = (statut) => {
    switch(statut) {
      case 'accepter':
        return 'success';
      case 'refuser':
        return 'danger';
      case 'en_attente':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  // Obtenir l'icône selon le type de transaction
  const getTransactionIcon = (type) => {
    switch(type) {
      case 'achat':
        return 'bi-cart-plus';
      case 'vente':
        return 'bi-cart-dash';
      case 'location':
        return 'bi-house-door';
      case 'estimation':
        return 'bi-graph-up';
      default:
        return 'bi-question-circle';
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1>
            <i className="bi bi-list-check me-2"></i>
            Mes demandes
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
                  className={`btn btn-outline-warning ${filter === "en_attente" ? "active" : ""}`}
                  onClick={() => setFilter("en_attente")}
                >
                  En attente
                </button>
                <button 
                  type="button" 
                  className={`btn btn-outline-success ${filter === "accepté" ? "active" : ""}`}
                  onClick={() => setFilter("accepté")}
                >
                  Acceptées
                </button>
                <button 
                  type="button" 
                  className={`btn btn-outline-danger ${filter === "refusé" ? "active" : ""}`}
                  onClick={() => setFilter("refusé")}
                >
                  Refusées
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
            <span className="ms-3">Chargement de vos demandes...</span>
          </div>
        )}

        {error && (
          <div className="alert alert-danger d-flex align-items-center" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
            <div>{error}</div>
            <button 
              className="btn btn-sm btn-outline-danger ms-3"
              onClick={fetchDemandes}
            >
              Réessayer
            </button>
          </div>
        )}

        {!loading && !error && filteredDemandes.length === 0 && (
          <div className="alert alert-info text-center py-4">
            <i className="bi bi-inbox fs-1 d-block mb-2"></i>
            <h5>Aucune demande trouvée</h5>
            <p className="mb-0">
              {filter === "tous" 
                ? "Vous n'avez aucune demande pour le moment." 
                : `Vous n'avez aucune demande avec le statut "${filter}".`}
            </p>
            {filter !== "tous" && (
              <button 
                className="btn btn-sm btn-outline-info mt-2"
                onClick={() => setFilter("tous")}
              >
                Voir toutes les demandes
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredDemandes.length > 0 && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <p className="text-muted mb-0">
                Affichage de {filteredDemandes.length} demande{filteredDemandes.length > 1 ? 's' : ''}
                {filter !== "tous" && ` (filtrées par statut "${filter}")`}
              </p>
            </div>
            
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th scope="col">Type</th>
                    <th scope="col">Message</th>
                    <th scope="col">Date</th>
                    <th scope="col">Statut</th>
                    <th scope="col" className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDemandes.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <i className={`bi ${getTransactionIcon(d.type_transaction)} me-2`}></i>
                          {d.type_transaction}
                        </div>
                      </td>
                      <td>
                        <div className="text-truncate" style={{maxWidth: '200px'}} title={d.message}>
                          {d.message || <span className="text-muted fst-italic">Aucun message</span>}
                        </div>
                      </td>
                      <td>
                        <small className="text-muted">{formatDate(d.date_demande)}</small>
                      </td>
                      <td>
                        <span className={`badge bg-${getStatusBadgeClass(d.statut)}`}>
                          {d.statut.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="text-end">
                        <Link 
                          to={`/demandes/${d.id}`} 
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

export default DemandesList;