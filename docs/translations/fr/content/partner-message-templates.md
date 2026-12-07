# French content: src/content/partner-message-templates.json

- Source: `src/content/partner-message-templates.json` (English blob `71a568c2f1449518b3e3d3472c07ab49b32bba00`)
- Language: French (`fr`)

The French file is the whole JSON document inside the fence below. Keys, order, codes, paths and names are unchanged; only visitor-facing text is French. `_comment` values are developer notes and stay in English.

````json
{
  "_comment": "E11.7-11: the copy-paste message templates in the partner asset kit. Each body holds {link} and {code} exactly once; the dashboard fills them with the partner's own /r/{CODE} link and code. Partner copy rules: sentence case, no exclamation marks, none of the brief's banned words, no reward figure or date (those come from configuration), and every template says that the partner earns commission.",
  "templates": [
    {
      "id": "short-post",
      "title": "Publication courte",
      "body": "Je suis partenaire de Valstara. Valstara vend directement des biens numériques, couverts par la Triple garantie, et sa liste d'attente est ouverte. Inscrivez-vous avec mon lien et confirmez votre adresse e-mail pour obtenir l'accès anticipé et une réduction de bienvenue sur votre première commande : {link} (ou saisissez le code {code}). L'accès anticipé ouvrira une fois la procédure d'attribution des lots du jeu-concours terminée et le transfert vers la boutique vérifié. Je peux recevoir une commission sur vos achats."
    },
    {
      "id": "direct-message",
      "title": "Message privé",
      "body": "Bonjour, j'ai rejoint le programme partenaires de Valstara. Valstara vend directement des biens numériques, couverts par la Triple garantie. Si vous rejoignez la liste d'attente avec mon lien et confirmez votre adresse e-mail, vous obtenez l'accès anticipé et une réduction de bienvenue sur votre première commande : {link}\n\nVous pouvez aussi saisir mon code, {code}, sous « Vous avez un code de parrainage ? » dans le formulaire d'inscription. L'accès anticipé ouvrira une fois la procédure d'attribution des lots du jeu-concours terminée et le transfert vers la boutique vérifié. Je peux recevoir une commission sur vos achats."
    },
    {
      "id": "community-post",
      "title": "Publication pour une communauté",
      "body": "Valstara, qui vend directement des biens numériques couverts par la Triple garantie, a ouvert sa liste d'attente. Les personnes qui s'inscrivent avec mon lien partenaire et confirment leur adresse e-mail obtiennent l'accès anticipé et une réduction de bienvenue sur leur première commande.\n\nLien : {link}\nCode : {code}\n\nL'accès anticipé ouvrira une fois la procédure d'attribution des lots du jeu-concours terminée et le transfert vers la boutique vérifié.\n\nTransparence : je suis partenaire de Valstara et je peux recevoir une commission sur les achats."
    }
  ]
}
````
