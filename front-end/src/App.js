import React from "react";
import { BrowserRouter, Routes, Route } from "react-router";

import Accueil from "./components/Accuiel";
import Login from "./components/Authautification/Login";
import Register from "./components/Authautification/Registre";
import About from "./components/About";
import Contact from "./components/Contact";
import UserProfile from "./components/Authautification/Profil";
import AdminDashboard from "./components/Administrateur/AdminDashboard";
import PasswordChange from "./components/Authautification/PasswordChange";
import AnnoncesFiltrees from "./components/annonce/annonceFiltrer";
import DetailsAnnonce from "./components/annonce/DetailsAnnonce";
import ListeContrats from "./components/contrat/ListeContrats";
import DetailContrat from "./components/contrat/DetailContrat";
import DemandesList from "./components/demande/DemandesList";
import DemandeDetail from "./components/demande/DetailsDemande";
import EntrepriseList from "./components/entreprise/ListesEntreprises";
import EntrepriseDetail from "./components/entreprise/EntrepriseDetails";
import EntrepriseDashboard from "./components/EntrepriseManager/EntrepriseDashboard";
import ModifierEntreprise from "./components/EntrepriseManager/ModifierEntreprise";
import MesEntreprisesSuivies from "./components/entreprise/Suivres";
import Favoris from "./components/annonce/Favoris";
import NotFoundPage from "./components/NotFoundPage";
import PredictionImmobilier from "./components/predictPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/annonces" element={<AnnoncesFiltrees />} />
        <Route path="/annonce/:id" element={<DetailsAnnonce />} />
        <Route path="/demandes" element={<DemandesList />} />
        <Route path="/demandes/:id" element={<DemandeDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/favoris" element={<Favoris />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/entreprise-manager" element={<EntrepriseDashboard />} />
        <Route path="/modifier-entreprise/:id" element={<ModifierEntreprise />} />
        <Route path="/suivres" element={ <MesEntreprisesSuivies />} />
        <Route path="/entreprise" element={<EntrepriseList />} />
        <Route path="/entreprise/:id" element={<EntrepriseDetail />} />
        <Route path="/contrats" element={<ListeContrats />} />
        <Route path="/contrats/:id" element={<DetailContrat />} />
        <Route path="/changer-mot-de-passe" element={<PasswordChange />} />
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/estimation" element={<PredictionImmobilier />} />
      </Routes>
    </BrowserRouter>
  );
}


export default App;