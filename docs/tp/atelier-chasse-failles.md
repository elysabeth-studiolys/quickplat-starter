# Atelier : chasse aux failles chez le binôme

Jour 3 après-midi · 30 min · binômes croisés

## Objectif

Attaquer l'API d'un autre binôme pour trouver ce qu'elle laisse passer. Les failles trouvées seront corrigées au palier P4.

## Déroulé

1. Échanger avec le binôme voisin : URL de l'API et collection Postman (5 min).
2. Tester chaque route (20 min) :
   - envoyer un body invalide : champ vide, prix négatif, mauvais type, texte de 10 000 caractères
   - changer les id dans les URL : id inexistant, id mal formé, id d'un autre restaurant
   - ajouter des champs en trop : `role`, `ownerId`, `id`, `createdAt`
   - envoyer un body JSON cassé
   - lire les réponses d'erreur : y voit-on une stack trace, un nom de table, un hash ?
3. Noter chaque faille dans le tableau ci-dessous.
4. Restitution : 2 minutes par binôme (5 min).

## Fiche à remplir

| Route | Requête envoyée | Réponse obtenue | Réponse attendue | Gravité (faible / moyenne / forte) |
| --- | --- | --- | --- | --- |
| | | | | |

## Critères de réussite

- [ ] Au moins 3 tests par route
- [ ] Chaque faille notée avec la requête qui la prouve
- [ ] La fiche est remise au binôme attaqué

On critique l'API, jamais la personne.
