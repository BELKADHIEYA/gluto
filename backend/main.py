import unicodedata
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from pathlib import Path

app = FastAPI(title="Gluto API")
# Structure des messages du formulaire Contact
class ContactMessage(BaseModel):
    nom: str
    email: str
    message: str

# Autoriser la communication avec le site web
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8086",
    "http://127.0.0.1:8086",
    "https://gluto-website-tunisie.onrender.com",
    "https://gluttela-issig.onrender.com",
],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Chemin du fichier Excel
FICHIER_EXCEL = (
    Path(__file__).parent
    / "data"
    / "Tunisia_Gluten_Free_Dataset_v1.1nidhal1.xlsx"
)


# Fonction pour charger les produits et les aliments
def charger_tous_les_produits():
    produits = pd.read_excel(
        FICHIER_EXCEL,
        sheet_name="Products"
    ).dropna(how="all")

    aliments = pd.read_excel(
        FICHIER_EXCEL,
        sheet_name="Generic_Foods"
    ).dropna(how="all")

    produits["type"] = "Produit de marque"
    aliments["type"] = "Aliment générique"

    df = pd.concat(
        [produits, aliments],
        ignore_index=True,
        sort=False
    )

    return df.fillna("")


# Page d'accueil
@app.get("/")
def accueil():
    return {
        "message": "Bienvenue sur Gluto",
        "status": "Application fonctionne"
    }


# Afficher tous les produits
@app.get("/produits")

# Recevoir les messages du formulaire Contact
@app.post("/contact")
def verifier_g018():
    df = charger_tous_les_produits()

    ligne = df[df["generic_id"] == "G018"]

    return ligne[
        ["generic_id", "food_name", "food_name_fr", "food_name_ar", "food_name_en"]
    ].to_dict(orient="records")
        
@app.get("/rechercher")
def rechercher_produit(nom: str):
    try:
        df = charger_tous_les_produits()

        colonnes_ar = [
            "product_name_ar",
            "food_name_ar"
        ]

        colonnes_autres = [
            "product_name",
            "product_name_fr",
            "product_name_en",
            "food_name",
            "food_name_fr",
            "food_name_en",
            "brand"
        ]

        def normaliser(texte):
            texte = unicodedata.normalize("NFKC", str(texte)).casefold()
            texte = "".join(
                c for c in texte
                if unicodedata.category(c) != "Mn"
            )
            texte = texte.replace("ـ", "")
            texte = texte.replace("أ", "ا")
            texte = texte.replace("إ", "ا")
            texte = texte.replace("آ", "ا")
            texte = texte.replace("ى", "ي")
            return texte.strip()

        recherche = normaliser(nom)

        if not recherche:
            return {"nombre_resultats": 0, "produits": []}

        synonymes = {
    # Pain
    "pain": ["خبز", "الخبز", "bread"],
    "خبز": ["الخبز", "pain", "bread"],
    "bread": ["pain", "خبز", "الخبز"],

    # Riz
    "riz": ["أرز", "الرز", "rice"],
    "أرز": ["الرز", "riz", "rice"],
    "rice": ["riz", "أرز", "الرز"],

    # Spaghetti
    "سباقتي": ["سباغيتي", "سباغتي", "spaghetti"],
    "سباغتي": ["سباغيتي", "سباقتي", "spaghetti"],
    "سباغيتي": ["سباقتي", "سباغتي", "spaghetti"],
    "spaghetti": ["سباغيتي", "سباقتي", "سباغتي"]
}

        est_arabe = any(
            "\u0600" <= caractere <= "\u06ff"
            for caractere in recherche
        )

        colonnes = colonnes_ar if est_arabe else (
            colonnes_ar + colonnes_autres
        )
        colonnes = colonnes_ar if est_arabe else (
            colonnes_ar + colonnes_autres
        )

        colonnes = [
            c for c in colonnes
            if c in df.columns
        ]

        termes = [recherche] + synonymes.get(recherche, [])

        masque = pd.Series(False, index=df.index)

        for colonne in colonnes:
            valeurs = df[colonne].fillna("").astype(str).map(normaliser)

            for terme in termes:
                masque |= valeurs.apply(
                    lambda valeur: normaliser(terme) in valeur.split()
                )

        resultat = df[masque]

        return {
            "nombre_resultats": len(resultat),
            "produits": resultat.to_dict(orient="records")
        }

    except Exception as erreur:
        return {"erreur": str(erreur)}

# Informations sur les feuilles Excel
@app.get("/inspecter")
def inspecter_excel():
    try:
        fichier = pd.ExcelFile(FICHIER_EXCEL)
        resultat = {}

        for feuille in fichier.sheet_names:
            df = pd.read_excel(
                FICHIER_EXCEL,
                sheet_name=feuille,
                nrows=5
            )

            resultat[feuille] = {
                "colonnes": list(df.columns),
                "exemples": df.fillna("").to_dict(
                    orient="records"
                )
            }

        return {
            "feuilles": fichier.sheet_names,
            "details": resultat
        }

    except Exception as erreur:
        return {"erreur": str(erreur)}




# Statistiques de la base de données
@app.get("/statistiques")
def statistiques():
    try:
        produits = pd.read_excel(
            FICHIER_EXCEL,
            sheet_name="Products"
        ).dropna(how="all")

        aliments = pd.read_excel(
            FICHIER_EXCEL,
            sheet_name="Generic_Foods"
        ).dropna(how="all")

        return {
            "produits_de_marque": len(produits),
            "aliments_generiques": len(aliments),
            "total": len(produits) + len(aliments)
        }

    except Exception as erreur:
        return {"erreur": str(erreur)}
    # Recevoir les messages du formulaire Contact
@app.post("/contact")
def recevoir_message(contact: ContactMessage):
    return {
        "success": True,
        "message": "Message reçu avec succès",
        "nom": contact.nom
    }
