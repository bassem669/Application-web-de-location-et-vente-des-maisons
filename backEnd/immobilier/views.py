from rest_framework.views import APIView
from rest_framework.decorators import api_view
from .models import *
from .serializers import *
from rest_framework import status
from rest_framework.response import Response
from django.utils import timezone
from django.contrib.auth.hashers import check_password

from rest_framework import generics, status
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Avg
from django.utils import timezone

from rest_framework.permissions import AllowAny
from rest_framework import viewsets

@api_view(['GET'])
def getUser(request, pk) :
    user = Utilisateur.objects.get(pk=pk)
    serializer = UtilisateurSerializer(user)
    return Response(serializer.data,status=status.HTTP_200_OK)

class ChangePasswordAPI(APIView):

    def put(self, request):
        try:
            user = Utilisateur.objects.get(id=request.data.get('id'))
                
            current_password = request.data.get('current_password')
            new_password = request.data.get('new_password')
            
            if not user.check_password(current_password):
                return Response({"success": False, "message": "Mot de passe actuel incorrect"})
                
            user.set_password(new_password)
            user.save()
            
            return Response({"success": True, "message": "Mot de passe modifié avec succès"})
            
        except Utilisateur.DoesNotExist:
            return Response({"success": False, "message": "Utilisateur non trouvé"}, status=status.HTTP_404_NOT_FOUND)
        
@api_view(['POST'])
def login(request):
    user_data = request.data.get('user', {})
    email = user_data.get('email')
    password = user_data.get('password')

    if not email or not password:
        return Response({'error': 'Email et mot de passe requis'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = Utilisateur.objects.get(email=email)
        
        # Vérification du mot de passe
        if check_password(password, user.mot_de_passe):
            serializer = UtilisateurSerializer(user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        else:
            return Response({'error': 'Mot de passe incorrect'}, status=status.HTTP_401_UNAUTHORIZED)

    except Utilisateur.DoesNotExist:
        return Response({'error': 'Email non trouvé'}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PUT"])
def modifier_utilisateur(request, pk):
    try:
        user = Utilisateur.objects.get(pk=pk)
    except Utilisateur.DoesNotExist:
        return Response({"error": "Utilisateur introuvable"}, status=status.HTTP_404_NOT_FOUND)
    serializer = UtilisateurSerializer(user, data=request.data, partial=True)  # partial=True = permet update partiel
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def ajouter_user(request):
    user_data = request.data
    role = user_data.get('roles', [])

    # Vérification que chaque rôle est valide
    valid_roles = ['admin', 'client', 'entrepreneur']
    if not all(r in valid_roles for r in role):
        return Response({'error': 'Rôle invalide'}, status=status.HTTP_400_BAD_REQUEST)

    # Vérification de l'existence de l'email
    email = user_data.get('email')
    if Utilisateur.objects.filter(email=email).exists():
        return Response({'error': 'Cet email est déjà utilisé'}, status=status.HTTP_400_BAD_REQUEST)

    serializer = UtilisateurSerializer(data=user_data)
    if serializer.is_valid():
        user = serializer.save()

        # Hash du mot de passe
        raw_password = user_data.get('mot_de_passe')
        if raw_password:
            user.set_password(raw_password)  # set_password gère le hash
            user.save()

        return Response(UtilisateurSerializer(user).data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
# Annonce 

@api_view(['GET'])
def getAnnonceHead(request) :
    annonce = Annonce.objects.filter(statut="active")[:5] 
    serializer = AnnonceSerializer(annonce,many=True)
    return Response(serializer.data,status=status.HTTP_200_OK)

@api_view(['GET'])
def getAnnonce(request) :
    annonce = Annonce.objects.filter(statut="active")
    serializer = AnnonceSerializer(annonce, many=True)
    return Response(serializer.data,status=status.HTTP_200_OK)

# filter par critères
@api_view(['GET'])
def getAnnoncesFiltrees(request):
    annonces = Annonce.objects.filter(statut="active")

    # critères sur Annonce
    type_transaction = request.GET.get('type_transaction')
    statut = request.GET.get('statut')

    if type_transaction:
        annonces = annonces.filter(type_transaction=type_transaction)
    if statut:
        annonces = annonces.filter(statut=statut)

    # critères sur BienImmobilier
    prix_min = request.GET.get('prix_min')
    prix_max = request.GET.get('prix_max')
    nb_pieces = request.GET.get('nb_pieces')
    surface_min = request.GET.get('surface_min')
    surface_max = request.GET.get('surface_max')
    type_bien = request.GET.get('type_bien')

    if prix_min:
        annonces = annonces.filter(bien__prix__gte=prix_min)
    if prix_max:
        annonces = annonces.filter(bien__prix__lte=prix_max)
    if nb_pieces:
        annonces = annonces.filter(bien__nb_pieces=nb_pieces)
    if surface_min:
        annonces = annonces.filter(bien__surface__gte=surface_min)
    if surface_max:
        annonces = annonces.filter(bien__surface__lte=surface_max)
    if type_bien:
        annonces = annonces.filter(bien__type_bien__iexact=type_bien)

    serializer = AnnonceSerializer(annonces, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

# Récupérer une annonce par ID
@api_view(['GET'])
def get_annonce_by_id(request, pk):
    try:
        annonce = Annonce.objects.get(pk=pk)
        annonce.nb_vue += 1
        annonce.save()
        serializer = AnnonceSerializer(annonce)
        return Response(serializer.data)
    except Annonce.DoesNotExist:
        return Response({"error": "Annonce non trouvée"}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_entreprises(request):
    enrteprises = Entreprise.objects.all()
    serializer = EntrepriseSerializer(enrteprises, many=True)
    return Response(serializer.data)


# Récupérer une entreprise par ID
@api_view(['GET'])
def get_entreprise_by_id(request, pk):
    try:
        entreprise = Entreprise.objects.get(pk=pk)
        serializer = EntrepriseSerializer(entreprise)
        return Response(serializer.data)
    except Entreprise.DoesNotExist:
        return Response({"error": "Entreprise non trouvée"}, status=status.HTTP_404_NOT_FOUND)
# Demande

@api_view(['POST'])
def postDemande(request) :
    client_id = data.request.get('client')
    annonce_id = data.request.get("annonce")
    
    data = request.data
    demande = DemandeSerializer(data=data)
    if demande.is_valid() :
        demande.save()

        annonce = Annonce.objects.get(id=annonce_id)
        annonce.nb_demande += 1
        annonce.save()

        utilisateur = Utilisateur.objects.get(id=client_id)
        utilisateur.nb_demandes += 1
        utilisateur.save()
        return Response({"msg" : 'le demande est envoyer avec sucess'},status=status.HTTP_200_OK)
    return Response({"error" : "error le demande est failed"},status=status.HTTP_400_BAD_REQUEST)

        


#cration liste favoris
class ListeFavorisAPI(APIView):
    
    def post(self, request):
        data = request.data
        listeFavoris = ListeFavorisSerializer(data=data)
        if listeFavoris.is_valid():
            listeFavoris.save()
            return Response(listeFavoris.data, status=status.HTTP_201_CREATED)
        return Response(listeFavoris.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request):
        # 🔹 Utiliser query_params pour GET
        client_id = request.query_params.get("client")

        if not client_id: 
            return Response({"error": "l'id du client est requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            client = Utilisateur.objects.get(id=client_id)
        except Utilisateur.DoesNotExist:
            return Response({"error": "Client introuvable"}, status=status.HTTP_404_NOT_FOUND)

        listeFavoris = ListeFavoris.objects.filter(client=client_id)
        serializer = ListeFavorisSerializer(listeFavoris, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        listeFavoris_id = request.data.get('id')
        nom = request.data.get('nom')

        if not nom:  
            return Response({"error": "Le champ 'nom' est requis"}, status=status.HTTP_400_BAD_REQUEST)

        if len(nom) <= 3:
            return Response({"error": "Le nom doit contenir plus de 3 caractères"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            listeFavoris = ListeFavoris.objects.get(id=listeFavoris_id)
        except ListeFavoris.DoesNotExist:
            return Response({"error": "La liste n'a pas été trouvée"}, status=status.HTTP_404_NOT_FOUND)

        listeFavoris.nom = nom
        listeFavoris.save()

        return Response({"msg": "La liste a été mise à jour avec succès"}, status=status.HTTP_200_OK)

    def delete(self, request):
        listeFavoris_id = request.data.get('id')
        try: 
            listeFavoris = ListeFavoris.objects.get(id=listeFavoris_id)
        except ListeFavoris.DoesNotExist:
            return Response({"error": "La liste n'a pas été trouvée"}, status=status.HTTP_404_NOT_FOUND)
        listeFavoris.delete()
        return Response({"msg": "La liste a été supprimée avec succès"}, status=status.HTTP_200_OK)


# ------------------------------
# Favoris
# ------------------------------
class FavorisAPI(APIView):

    def post(self, request):
        data = request.data
        annonce_id = request.data.get("annonce")
        
        favoris = FavorisSerializer(data=data)
        if favoris.is_valid():
            favoris.save()
            try:
                annonce = Annonce.objects.get(pk=annonce_id)
                annonce.nb_favoris += 1
                annonce.save()
            except Annonce.DoesNotExist:
                return Response({"error": "Annonce introuvable"}, status=status.HTTP_404_NOT_FOUND)
            return Response(favoris.data, status=status.HTTP_201_CREATED)
        return Response(favoris.errors, status=status.HTTP_400_BAD_REQUEST)
 
    def get(self, request):
        # 🔹 Utiliser query_params pour GET
        liste_id = request.query_params.get("liste")

        if not liste_id: 
            return Response({"error": "l'id de la liste est requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            ListeFavoris.objects.get(id=liste_id)
        except ListeFavoris.DoesNotExist:
            return Response({"error": "Liste introuvable"}, status=status.HTTP_404_NOT_FOUND)

        favoris = Favoris.objects.filter(liste=liste_id)
        serializer = FavorisSerializer(favoris, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request):
        favoris_id = request.query_params.get('id')
        try: 
            favoris = Favoris.objects.get(id=favoris_id)
        except Favoris.DoesNotExist:
            return Response({"error": "L'annonce n'est pas trouvée dans la liste"}, status=status.HTTP_404_NOT_FOUND)
        
        # décrémenter le compteur nb_favoris
        annonce = favoris.annonce
        if annonce.nb_favoris > 0:
            annonce.nb_favoris -= 1
            annonce.save()

        favoris.delete()
        return Response({"msg": "L'annonce a été supprimée avec succès de la liste"}, status=status.HTTP_200_OK)
    

class CheckAvisAPI(APIView):

    def get(self, request):
        client_id = request.query_params.get('client')
        entreprise_id = request.query_params.get('entreprise')

        if not client_id or not entreprise_id:
            return Response(
                {"error": "client et entreprise sont requis"},
                status=status.HTTP_400_BAD_REQUEST
            )

        exists = Avis.objects.filter(client_id=client_id, entreprise_id=entreprise_id).exists()

        data = None
        if exists:
            avis = Avis.objects.get(client_id=client_id, entreprise_id=entreprise_id)
            data = AvisSerializer(avis).data

        return Response({"exists": exists, "data": data}, status=status.HTTP_200_OK)
    

class AvisAPI(APIView) :


    def post(self, request):
        serializer = AvisSerializer(data=request.data)
        entreprise = Entreprise.objects.get(id=request.data.get('entreprise_id'))
        if serializer.is_valid():
            serializer.save()
            moyenne = Avis.objects.filter(entreprise=entreprise).aggregate(Avg("note"))["note__avg"] or 0
            entreprise.avisMoyen = round(moyenne, 2)
            entreprise.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def put(self, request) :
        avis_id = request.data.get("id")
        entreprise = Entreprise.objects.get(id=request.data.get('entreprise_id'))
        
        try:
            avis = Avis.objects.get(id=avis_id)
        except Avis.DoesNotExist:
            return Response({"error": "avis introuvable"}, status=status.HTTP_404_NOT_FOUND)

        serializer = AvisSerializer(avis, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            moyenne = Avis.objects.filter(entreprise=entreprise).aggregate(Avg("note"))["note__avg"] or 0
            entreprise.avisMoyen = round(moyenne, 2)
            entreprise.save()
            return Response({"msg": "Avis mis à jour avec succès"}, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request) :
        avis_id = request.query_params.get('id')
        entreprise = Entreprise.objects.get(id=request.query_params.get('entreprise_id'))

        try:
            avis = Avis.objects.get(id=avis_id)
        except Avis.DoesNotExist:
            return Response({"error": "avis introuvable"}, status=status.HTTP_404_NOT_FOUND)
        
        avis.delete()
        moyenne = Avis.objects.filter(entreprise=entreprise).aggregate(Avg("note"))["note__avg"] or 0
        entreprise.avisMoyen = round(moyenne, 2)
        entreprise.save()
        return Response({"msg" : "l'annonce est supprimier avec sucess de la liste"},status=status.HTTP_200_OK)


# 1. Avis par client
@api_view(["GET"])
def avis_par_client(request):
    entreprise_id = request.query_params.get("entreprise")
    client_id = request.query_params.get("client")

    avis = Avis.objects.filter(client_id=client_id, entreprise_id=entreprise_id).first()

    if avis:
        serializer = AvisSerializer(avis)
        return Response(serializer.data, status=status.HTTP_200_OK)
    else:
        # On retourne null au lieu d'une erreur
        return Response(None, status=status.HTTP_200_OK)


# 2. Avis par entreprise
@api_view(["GET"])
def avis_par_entreprise(request):
    entreprise_id = request.query_params.get("entreprise")

    if not entreprise_id:
        return Response({"error": "Paramètre 'entreprise' manquant"}, status=status.HTTP_400_BAD_REQUEST)

    avis = Avis.objects.filter(entreprise_id=entreprise_id).select_related("entreprise", "client")
    serializer = AvisSerializer(avis, many=True)

    return Response(serializer.data, status=status.HTTP_200_OK)

class SuivreAPI(APIView) :
    
    def post(self, request):
        data = request.data

        client = get_object_or_404(Utilisateur, id=data.get("client"))
        entreprise = get_object_or_404(Entreprise, id=data.get("entreprise"))

        # Vérifier si le suivi existe déjà
        if Suivi.objects.filter(client=client, entreprise=entreprise).exists():
            return Response({"msg": "Vous suivez déjà cette entreprise"}, status=status.HTTP_400_BAD_REQUEST)

        suivi_serializer = SuiviSerializer(data=data)
        if suivi_serializer.is_valid():
            suivi_serializer.save()
            return Response({"msg": "L'entreprise a été suivie"}, status=status.HTTP_201_CREATED)
        return Response(suivi_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    
    def get(self, request):
        suivis = Suivi.objects.filter(client=request.query_params.get("client"))
        serializer = SuiviSerializer(suivis, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request) :
        client_id = request.data.get("client")
        entreprise_id = request.data.get("entreprise")

        try:
            suivi = Suivi.objects.get(client_id=client_id, entreprise_id=entreprise_id)
            suivi.delete()
            return Response({"msg": "suivi supprimé"}, status=status.HTTP_200_OK)
        except Suivi.DoesNotExist:
            return Response({"msg": "aucun suivi trouvé"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["GET"])
def checkSuivi(request) :

    client_id = request.query_params.get("client")
    entreprise_id = request.query_params.get("entreprise")
    try :
        suivi = Suivi.objects.get(entreprise=entreprise_id, client=client_id)

    except Suivi.DoesNotExist :
        return Response({"msg": "false"}, status=status.HTTP_200_OK)
    return Response({"msg" : "true"}, status=status.HTTP_200_OK)



class DemandeListCreateAPIView(APIView):
    def get(self, request):
        client_id = request.query_params.get("client")
        if not client_id:
            return Response({"error": "client_id est requis"}, status=status.HTTP_400_BAD_REQUEST)

        demandes = Demande.objects.filter(client=client_id)
        serializer = DemandeSerializer(demandes, many=True)
        return Response(serializer.data)

    def post(self, request):
        client_id = request.data.get("client")
        if not client_id:
            return Response({"error": "Le champ 'client' est requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            client = Utilisateur.objects.get(pk=client_id)
        except Utilisateur.DoesNotExist:
            return Response({"error": "Client introuvable"}, status=status.HTTP_404_NOT_FOUND)

        serializer = DemandeSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(client=client)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DemandeDetailAPIView(APIView):
    def get_object(self, id, client_id):
        try:
            return Demande.objects.get(id=id, client=client_id)
        except Demande.DoesNotExist:
            return None

    def get(self, request, id):
        client_id = request.query_params.get("client")  # ← récupérer client_id côté GET
        if not client_id:
            return Response({"error": "Le champ 'client' est requis"}, status=status.HTTP_400_BAD_REQUEST)

        demande = self.get_object(id, client_id)
        if not demande:
            return Response({"error": "Demande introuvable"}, status=status.HTTP_404_NOT_FOUND)
        serializer = DemandeSerializer(demande)
        return Response(serializer.data)

    def put(self, request, id):
        client_id = request.data.get("client")
        if not client_id:
            return Response({"error": "Le champ 'client' est requis"}, status=status.HTTP_400_BAD_REQUEST)

        demande = self.get_object(id, client_id)
        if not demande:
            return Response({"error": "Demande introuvable"}, status=status.HTTP_404_NOT_FOUND)

        serializer = DemandeSerializer(demande, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()  # le client reste inchangé
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, id):
        client_id = request.query_params.get("client")  # <-- cohérent avec GET
        if not client_id:
            return Response({"error": "Le champ 'client' est requis"}, status=status.HTTP_400_BAD_REQUEST)

        demande = self.get_object(id, client_id)
        if not demande:
            return Response({"error": "Demande introuvable"}, status=status.HTTP_404_NOT_FOUND)
        demande.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    

class EntreprisesSuiviesView(APIView):
    def get(self, request):
        client_id = request.query_params.get('client_id')
        if not client_id:
            return Response({"error": "client_id requis"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Récupérer les entreprises suivies par ce client
        suivis = Suivi.objects.filter(client_id=client_id).select_related('entreprise')
        entreprises = [suivi.entreprise for suivi in suivis]
        
        serializer = EntrepriseSerializer(entreprises, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)



class ContratAPI(APIView):

    def get(self, request):
        contrat_id = request.query_params.get('id')
        client_id = request.query_params.get('client')

        if contrat_id:

            try:
                contrat = Contrat.objects.get(id=contrat_id)

                if client_id and contrat.client_id != int(client_id):
                    return Response({"error": "Ce contrat ne vous appartient pas"}, status=status.HTTP_403_FORBIDDEN)

                serializer = ContratSerializer(contrat)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Contrat.DoesNotExist:
                return Response({"error": "Contrat introuvable"}, status=status.HTTP_404_NOT_FOUND)

        contrats = Contrat.objects.all()

        if client_id:
            contrats = contrats.filter(client_id=client_id)

        serializer = ContratSerializer(contrats, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        contrat_id = request.data.get('id')
        if not contrat_id:
            return Response({"error": "id requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            contrat = Contrat.objects.get(id=contrat_id)
        except Contrat.DoesNotExist:
            return Response({"error": "Contrat introuvable"}, status=status.HTTP_404_NOT_FOUND)

        statut = request.data.get('statut')
        if statut:
            contrat.statut = statut
            if statut == "signé":
                contrat.signature_client = timezone.now()

        serializer = ContratSerializer(contrat, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"msg": "Contrat mis à jour avec succès"}, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    


# views.py
from rest_framework.decorators import api_view
from rest_framework.response import Response
from model_ml import predict_bien_location, predict_bien_vente
from .serializers import BienPredictionSerializer

@api_view(['POST'])
def predict_bien_api(request):
    type_transaction = request.query_params.get("type_transaction")
    if(type_transaction == "location") :
        serializer = BienPredictionSerializer(data=request.data)
        if serializer.is_valid():
            result = predict_bien_location(serializer.validated_data)
            return Response({"prix_estime": round(result, 2)})
        return Response(serializer.errors, status=400)
    
    serializer = BienPredictionSerializer(data=request.data)
    if serializer.is_valid():
        result = predict_bien_vente(serializer.validated_data)
        return Response({"prix_estime": round(result, 2)})
    return Response(serializer.errors, status=400)
    
