# ml_model.py
import joblib
import pandas as pd

pipelineVente = joblib.load("random_forest.pkl")
pipelineLocation = joblib.load("model_polynominal.pkl")

def predict_bien_vente(features_dict):

    X = pd.DataFrame([features_dict], columns=[
        "surface","nb_pieces","type_bien","classe_energetique","date_construction","ville"
    ])
    
    return pipelineVente.predict(X)[0]


def predict_bien_location(features_dict):

    X = pd.DataFrame([features_dict], columns=[
        "surface","nb_pieces","type_bien","classe_energetique","date_construction","ville"
    ])
    
    return pipelineLocation.predict(X)[0]