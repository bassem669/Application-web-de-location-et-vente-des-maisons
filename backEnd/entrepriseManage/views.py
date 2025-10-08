from django.shortcuts import get_object_or_404
import immobilier.models  as immoMdls
from rest_framework.views import APIView
from rest_framework.decorators import api_view
import immobilier.serializers as  immoSeri

from rest_framework import status
from rest_framework.response import Response



class EntrepriseAPI(APIView):

    def post(self, request):
        data = request.data
        serializer = immoSeri.EntrepriseSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response({"msg": "Entreprise créée avec succès", "data": serializer.data}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request):
        entreprise = immoMdls.Entreprise.objects.get(entrepreneur=request.query_params.get("entrepreneur"))
        serializer = immoSeri.EntrepriseSerializer(entreprise)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, id):
        if not id:
            return Response({"error": "id requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            entreprise = immoMdls.Entreprise.objects.get(id=id)
        except immoMdls.Entreprise.DoesNotExist:
            return Response({"error": "Entreprise introuvable"}, status=status.HTTP_404_NOT_FOUND)

        serializer = immoSeri.EntrepriseSerializer(entreprise, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"msg": "Entreprise mise à jour avec succès", "data": serializer.data}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        entreprise_id = request.data.get('id')
        if not entreprise_id:
            return Response({"error": "id requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            entreprise = immoMdls.Entreprise.objects.get(id=entreprise_id)
            entreprise.delete()
            return Response({"msg": "Entreprise supprimée avec succès"}, status=status.HTTP_200_OK)
        except immoMdls.Entreprise.DoesNotExist:
            return Response({"error": "Entreprise introuvable"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PUT"])
def traiterDemande(request) :
    statut = request.data.get('statut')
    demande_id = request.data.get("id")

    if not statut or not demande_id:
        return Response({"error": "Le champ 'statut' et 'id' sont requis"}, status=status.HTTP_400_BAD_REQUEST)

    try : 
        demande = immoMdls.Demande.objects.get(id=demande_id)
    except immoMdls.Demande.DoesNotExist :
        return Response({"error": "Le demande n'a pas été trouvée"},status=status.HTTP_404_NOT_FOUND)

    demande.statut = statut
    demande.save()

    msg = "Le demande est accepteé" if statut.lower() == "accepter" else "Le demande est refuseé"
    return Response({"msg": msg}, status=status.HTTP_200_OK)

class PhotoListCreateAPIView(APIView):

    def get(self, request):
        bien_id = request.data.get('bien')
        if bien_id:
            photos = immoMdls.Photo.objects.filter(bien_id=bien_id).order_by('ordre')
        else:
            photos = immoMdls.Photo.objects.all().order_by('ordre')

        serializer = immoSeri.PhotoSerializer(photos, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = immoSeri.PhotoSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# === API pour Annonce + Biens liés ===
class AnnonceAPI(APIView):

    def post(self, request):
        entreprise_id = request.data.get("entreprise")
        data = request.data
        annonce_serializer = immoSeri.AnnonceSerializer(data=data)
        bien_data = data.get("bien", {})
        if annonce_serializer.is_valid():
            annonce_serializer.save()
            entreprise = immoMdls.Entreprise.objects.get(id=entreprise_id)

            entreprise.nb_annonce += 1
            entreprise.save()
            
            return Response(annonce_serializer.data, status=status.HTTP_201_CREATED)

        return Response(annonce_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request):
        entreprise_id = request.query_params.get('entreprise')
        annonces = immoMdls.Annonce.objects.all()

        if entreprise_id:
            annonces = annonces.filter(entreprise_id=entreprise_id)

        serializer = immoSeri.AnnonceSerializer(annonces, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        annonce_id = request.data.get('id')
        if not annonce_id:
            return Response({"error": "id requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            annonce = immoMdls.Annonce.objects.get(id=annonce_id)
        except immoMdls.Annonce.DoesNotExist:
            return Response({"error": "Annonce introuvable"}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = immoSeri.AnnonceSerializer(annonce, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        annonce_id = request.data.get('id')
        if not annonce_id:
            return Response({"error": "id requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            annonce = immoMdls.Annonce.objects.get(id=annonce_id)
            try:
                bien = immoMdls.BienImmobilier.objects.get(annonce=annonce_id)
                serializer = immoSeri.BienImmobilierSerializer(bien)
                bien_data = serializer.data
                adresse = immoMdls.Adresse.objects.get(id=bien_data.get("adresse").get("id"))
                adresse.delete() 
                bien.delete()
            except immoMdls.BienImmobilier.DoesNotExist:
                return Response({"error": "bienimmobilier introuvable"}, status=status.HTTP_400_BAD_REQUEST)

            annonce.delete()
            return Response({"msg": "Annonce et biens supprimés"}, status=status.HTTP_200_OK)
        except immoMdls.Annonce.DoesNotExist:
            return Response({"error": "Annonce introuvable"}, status=status.HTTP_404_NOT_FOUND)
        


@api_view(['DELETE'])
def supprimer_photo(request):
    photo = get_object_or_404(immoMdls.Photo, pk=request.query_params.get('id'))
    
    if photo.url:
        photo.url.delete(save=False)
    
    photo.delete()
    return Response({"message": "Photo supprimée avec succès."}, status=status.HTTP_204_NO_CONTENT)

class ContratAPI(APIView):

    def post(self, request):
        data = request.data

        # Récupération des relations
        try:
            client = immoMdls.Utilisateur.objects.get(id=data['client'])
        except immoMdls.Utilisateur.DoesNotExist:
            return Response({"error": "Client introuvable"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            bien = immoMdls.BienImmobilier.objects.get(id=data['bien'])
        except immoMdls.BienImmobilier.DoesNotExist:
            return Response({"error": "Bien introuvable"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            annonce = immoMdls.Annonce.objects.get(id=data['annonce'])
        except immoMdls.Annonce.DoesNotExist:
            return Response({"error": "Annonce introuvable"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            entreprise = immoMdls.Entreprise.objects.get(id=data['entreprise'])
        except immoMdls.Entreprise.DoesNotExist:
            return Response({"error": "Entreprise introuvable"}, status=status.HTTP_400_BAD_REQUEST)

        if annonce.etat in ['vendu', 'en location']:
            return Response({"msg": "le bien a déjà un contrat"}, status=status.HTTP_226_IM_USED)
        # Création du contrat
        contrat_serializer = immoSeri.ContratSerializer(data=data)
        if contrat_serializer.is_valid() :
            contrat_serializer.save()
            if(data.get("type_contrat") == 'vente') :
                annonce.etat = 'vendu'
            else :
                annonce.etat = 'en location'
            annonce.save()
            return Response({"msg": "Contrat créé avec succès"}, status=status.HTTP_201_CREATED)
        return Response(contrat_serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

    def get(self, request):
        contrats = immoMdls.Contrat.objects.all()

        # Filtrage par client, entreprise, ou bien si fourni

        entreprise_id = request.query_params.get('entreprise_id')

        if entreprise_id:
            contrats = contrats.filter(entreprise_id=entreprise_id)

        serializers = immoSeri.ContratSerializer(contrats, many=True)

        return Response(serializers.data, status=status.HTTP_200_OK)

    def put(self, request):
        contrat_id = request.data.get('id')
        if not contrat_id:
            return Response({"error": "id requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            contrat = immoMdls.Contrat.objects.get(id=contrat_id)
        except immoMdls.Contrat.DoesNotExist:
            return Response({"error": "Contrat introuvable"}, status=status.HTTP_404_NOT_FOUND)

        serializer = immoSeri.ContratSerializer(contrat, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"msg": "Contrat mis à jour avec succès"}, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        contrat_id = request.data.get('id')
        if not contrat_id:
            return Response({"error": "id requis"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            contrat = immoMdls.Contrat.objects.get(id=contrat_id)
        except immoMdls.Contrat.DoesNotExist:
            return Response({"error": "Contrat introuvable"}, status=status.HTTP_404_NOT_FOUND)

        contrat.delete()
        return Response({"msg": "Contrat supprimé avec succès"}, status=status.HTTP_200_OK)
    
class DemandeListCreateAPIView(APIView):
    def get(self, request):
        entreprise_id = request.query_params.get("entreprise")
        if not entreprise_id:
            return Response({"error": "client_id est requis"}, status=status.HTTP_400_BAD_REQUEST)

        demandes = immoMdls.Demande.objects.filter(entreprise=entreprise_id)
        serializer = immoSeri.DemandeSerializer(demandes, many=True)
        return Response(serializer.data)