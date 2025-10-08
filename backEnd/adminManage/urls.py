from django.urls import path
from .views import *
urlpatterns = [
      # --- Annonce ---
    path("annonces/", getAnnonce, name="get_annonces"),  # GET toutes les annonces
    path("annonce/organiser/", organisierAnnonce, name="organiser_annonce"),  # PUT statut d'une annonce

    # --- Utilisateurs ---
    path("utilisateurs/", getUser, name="get_users"),  # GET tous les utilisateurs
    path("utilisateur/supprimer/", supprimerUser, name="supprimer_user"),  # DELETE un utilisateur
    path("utilisateur/modifier-role/", modifierRole, name="modifier_role"), 
]