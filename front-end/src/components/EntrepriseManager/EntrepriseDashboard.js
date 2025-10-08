import React, { useState } from 'react';
import { Building, Home, FileText } from 'lucide-react';
import EntrepriseProfile from './EntrepriseManager';
import DemandeManager from './DemandeManager ';
import AnnonceManager from './AnnonceManager ';
import ContratManager from './ContratManager';
import Navbar from '../NavBar';

const EntrepriseDashboard = () => {
  const [activeTab, setActiveTab] = useState('entreprise');


  return (
    <>
    <Navbar />
    <div className="container-fluid">
      <div className="row">
        {/* Sidebar */}
        <div className="col-lg-2 bg-light border-end vh-100 sticky-top">
          <div className="p-3">
            <h5 className="mb-4">Entreprise Manager</h5>
            <nav className="nav flex-column">
              <button
                className={`nav-link text-start d-flex align-items-center ${activeTab === 'entreprise' ? 'active' : ''}`}
                onClick={() => setActiveTab('entreprise')}
              >
                <Building size={18} className="me-2" />
                Entreprise
              </button>
              <button
                className={`nav-link text-start d-flex align-items-center ${activeTab === 'annonces' ? 'active' : ''}`}
                onClick={() => setActiveTab('annonces')}
              >
                <Home size={18} className="me-2" />
                Annonces
              </button>
              <button
                className={`nav-link text-start d-flex align-items-center ${activeTab === 'demandes' ? 'active' : ''}`}
                onClick={() => setActiveTab('demandes')}
              >
                <FileText size={18} className="me-2" />
                Demandes
              </button>
              <button
                className={`nav-link text-start d-flex align-items-center ${activeTab === 'contrats' ? 'active' : ''}`}
                onClick={() => setActiveTab('contrats')}
              >
                <FileText size={18} className="me-2" />
                Contrats
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="col-lg-10">
          {activeTab === 'entreprise' && <EntrepriseProfile />}
          {activeTab === 'annonces' && <AnnonceManager />}
          {activeTab === 'demandes' && <DemandeManager />}
          {activeTab === 'contrats' && <ContratManager />}
        </div>
      </div>
    </div>
    </>
  );
};

export default EntrepriseDashboard;