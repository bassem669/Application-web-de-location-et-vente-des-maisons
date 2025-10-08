from rest_framework import serializers
from .models import *


class UtilisateurSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = Utilisateur
        fields = '__all__'
        



class EntrepriseSerializer(serializers.ModelSerializer):
    entrepreneur_id = serializers.PrimaryKeyRelatedField(
    queryset=Utilisateur.objects.filter(roles__contains=['entrepreneur']),
    source='entrepreneur',
    write_only=True
)


    entrepreneur = UtilisateurSerializer(read_only=True)

    class Meta:
        model = Entreprise
        fields = [
            'id', 'nom_entreprise', 'adresse', 'code_postal', 'ville',
            'email_contact', 'telephone', 'entrepreneur', 'entrepreneur_id',"nb_annonce","nb_suivre",
            "avisMoyen",'cree_le', 'maj_le'
        ]


class AdresseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Adresse
        fields = '__all__'
        extra_kwargs = {
            "bien": {"required": False}  # <- bien est géré automatiquement
        }

class PhotoSerializer(serializers.ModelSerializer):
    url = serializers.ImageField(use_url=True) 

    class Meta:
        model = Photo
        fields = '__all__'



class BienImmobilierSerializer(serializers.ModelSerializer):
    adresse = AdresseSerializer()
    photos = PhotoSerializer(many=True, required=False)

    class Meta:
        model = BienImmobilier
        fields = '__all__'

    def create(self, validated_data):
        adresse_data = validated_data.pop('adresse')

        bien = BienImmobilier.objects.create(**validated_data)

        # Créer adresse liée
        Adresse.objects.create(bien=bien, **adresse_data)

        return bien

    def update(self, instance, validated_data):
        adresse_data = validated_data.pop('adresse', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Update adresse
        if adresse_data:
            Adresse.objects.filter(bien=instance).update(**adresse_data)

        return instance

class AnnonceSerializer(serializers.ModelSerializer):
    bien = BienImmobilierSerializer()

    class Meta:
        model = Annonce
        fields = '__all__'

    def create(self, validated_data):
        bien_data = validated_data.pop('bien')
        annonce = Annonce.objects.create(**validated_data)
        bien_serializer = BienImmobilierSerializer(data=bien_data)
        bien_serializer.is_valid(raise_exception=True)
        bien_serializer.save(annonce=annonce)  # on relie le bien à l'annonce
        return annonce

    def update(self, instance, validated_data):
        bien_data = validated_data.pop('bien', None)

        # mise à jour de l'annonce
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # mise à jour du bien + adresse
        if bien_data:
            bien_instance, _ = BienImmobilier.objects.get_or_create(annonce=instance)
            bien_serializer = BienImmobilierSerializer(instance=bien_instance, data=bien_data, partial=True)
            bien_serializer.is_valid(raise_exception=True)
            bien_serializer.save()

        return instance

    


class DemandeSerializer(serializers.ModelSerializer):
    # Pour POST : utiliser les IDs
    client = serializers.PrimaryKeyRelatedField(queryset=Utilisateur.objects.all())
    entreprise = serializers.PrimaryKeyRelatedField(queryset=Entreprise.objects.all())
    annonce = serializers.PrimaryKeyRelatedField(queryset=Annonce.objects.all())


    client_detail = UtilisateurSerializer(source='client', read_only=True)
    entreprise_detail = EntrepriseSerializer(source='entreprise', read_only=True)
    annonce_detail = AnnonceSerializer(source='annonce', read_only=True)

    class Meta:
        model = Demande
        fields = '__all__'


class FavorisSerializer(serializers.ModelSerializer):
    # For write: accept only ID
    annonce = serializers.PrimaryKeyRelatedField(queryset=Annonce.objects.all(), write_only=True)
    # For read: show full details
    annonce_details = AnnonceSerializer(source='annonce', read_only=True)

    class Meta:
        model = Favoris
        fields = ['id', 'annonce', 'annonce_details', 'liste','date_ajout']  # include other fields of Favoris as needed


class ListeFavorisSerializer(serializers.ModelSerializer):
    favoris = FavorisSerializer(many=True, read_only=True)
    
    class Meta:
        model = ListeFavoris
        fields = '__all__'



class AvisSerializer(serializers.ModelSerializer):
    client = UtilisateurSerializer(read_only=True)
    entreprise = EntrepriseSerializer(read_only=True)

    client_id = serializers.PrimaryKeyRelatedField(
        queryset=Utilisateur.objects.all(), write_only=True, source="client"
    )
    entreprise_id = serializers.PrimaryKeyRelatedField(
        queryset=Entreprise.objects.all(), write_only=True, source="entreprise"
    )

    class Meta:
        model = Avis
        fields = ["id", "note", "commentaire", "date_avis", "client", "entreprise", "client_id", "entreprise_id"]



class SuiviSerializer(serializers.ModelSerializer):
    entreprise_nom = serializers.CharField(source="entreprise.nom_entreprise", read_only=True)
    
    class Meta:
        model = Suivi
        fields = ["id", "client", "entreprise", "entreprise_nom", "date_suivi"]


class ContratSerializer(serializers.ModelSerializer):
    # Pour POST : utiliser les IDs
    client = serializers.PrimaryKeyRelatedField(queryset=Utilisateur.objects.all())
    entreprise = serializers.PrimaryKeyRelatedField(queryset=Entreprise.objects.all())
    annonce = serializers.PrimaryKeyRelatedField(queryset=Annonce.objects.all())


    client_detail = UtilisateurSerializer(source='client', read_only=True)
    entreprise_detail = EntrepriseSerializer(source='entreprise', read_only=True)
    annonce_detail = AnnonceSerializer(source='annonce', read_only=True)
    
    class Meta:
        model = Contrat
        fields = '__all__'




class BienPredictionSerializer(serializers.Serializer):
    surface = serializers.IntegerField()
    nb_pieces = serializers.IntegerField()
    type_bien = serializers.CharField(max_length=50)
    classe_energetique = serializers.CharField(max_length=2)
    date_construction = serializers.IntegerField()
    ville = serializers.CharField(max_length=255)
