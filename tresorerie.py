# -*- coding: utf-8 -*-
"""
Application de gestion de trésorerie simple.
"""
import json
import os
from datetime import datetime
import argparse

FICHIER_DONNEES = "data.json"

def charger_donnees():
    """Charge les données depuis le fichier JSON."""
    if not os.path.exists(FICHIER_DONNEES):
        return {"recettes": [], "depenses": []}
    with open(FICHIER_DONNEES, 'r', encoding='utf-8') as f:
        try:
            if os.path.getsize(FICHIER_DONNEES) == 0:
                return {"recettes": [], "depenses": []}
            return json.load(f)
        except json.JSONDecodeError:
            return {"recettes": [], "depenses": []}

def sauvegarder_donnees(donnees):
    """Sauvegarde les données dans le fichier JSON."""
    with open(FICHIER_DONNEES, 'w', encoding='utf-8') as f:
        json.dump(donnees, f, indent=4, ensure_ascii=False)

def ajouter_recette(montant, description):
    """Ajoute une recette."""
    donnees = charger_donnees()
    recette = {
        "montant": float(montant),
        "description": description,
        "date": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    donnees["recettes"].append(recette)
    sauvegarder_donnees(donnees)
    print(f"Recette ajoutée : {montant}€ - {description}")

def ajouter_depense(montant, description):
    """Ajoute une dépense."""
    donnees = charger_donnees()
    depense = {
        "montant": float(montant),
        "description": description,
        "date": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    donnees["depenses"].append(depense)
    sauvegarder_donnees(donnees)
    print(f"Dépense ajoutée : {montant}€ - {description}")

def afficher_bilan():
    """Calcule et affiche le bilan."""
    donnees = charger_donnees()
    total_recettes = sum(r['montant'] for r in donnees['recettes'])
    total_depenses = sum(d['montant'] for d in donnees['depenses'])
    bilan = total_recettes - total_depenses

    print("\n--- Bilan de Trésorerie ---")
    print(f"Recettes totales : {total_recettes:.2f}€")
    print(f"Dépenses totales : {total_depenses:.2f}€")
    print("---------------------------")
    print(f"Solde final      : {bilan:.2f}€")
    print("---------------------------\n")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Gestion de trésorerie simple.")
    subparsers = parser.add_subparsers(dest="commande", help="Commandes disponibles", required=True)

    # Commande pour ajouter une recette
    parser_recette = subparsers.add_parser("recette", help="Ajouter une recette")
    parser_recette.add_argument("montant", type=float, help="Montant de la recette")
    parser_recette.add_argument("description", type=str, help="Description de la recette")

    # Commande pour ajouter une dépense
    parser_depense = subparsers.add_parser("depense", help="Ajouter une dépense")
    parser_depense.add_argument("montant", type=float, help="Montant de la dépense")
    parser_depense.add_argument("description", type=str, help="Description de la dépense")

    # Commande pour afficher le bilan
    subparsers.add_parser("bilan", help="Afficher le bilan")

    args = parser.parse_args()

    if args.commande == "recette":
        ajouter_recette(args.montant, args.description)
    elif args.commande == "depense":
        ajouter_depense(args.montant, args.description)
    elif args.commande == "bilan":
        afficher_bilan()
