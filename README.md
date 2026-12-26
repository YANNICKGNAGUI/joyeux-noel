# 🎄 Joyeux Noël — la carte interactive

Une carte de Noël animée, à ouvrir dans un navigateur : le Père Noël pose une
question (« Tu as été sage cette année ? »), le bouton **Non** fuit quand le
curseur s'en approche, le bouton **Oui** grandit à chaque étape, et quand on
clique sur **Oui**, un email « J'ai été sage cette année ! 🎄 » part vers
`yannickgnagui4@gmail.com`, puis la carte **Joyeux Noël !** s'affiche. 🎅

> Inspiré du projet BD, habillé pour Noël : fond nuit étoilée, flocons de neige,
> bouton vert, cadeau 🎁 et vœux de Joyeux Noël.

## Comment ça marche

```
Carte (index.html)  →  send.php  →  Outlook (compte Gmail du PC)  →  boîte Gmail
```

- `send.php` choisit automatiquement la meilleure méthode :
  1. **Outlook** déjà configuré sur le PC (méthode utilisée, aucun mot de passe) ;
  2. sinon, le SMTP Gmail si `mail.config.php` contient un mot de passe
     d'application (voir `mail.config.example.php`).
- Le serveur local d'envoi (`php -S 127.0.0.1:8081`) peut être lancé avec
  `demarrer.bat`, ou automatiquement à l'ouverture de Windows via
  `serveur-cache.vbs`.

## Envoi automatique sur n'importe quel PC (Web3Forms)

C'est l'option « tout automatique » : elle fonctionne sur son PC comme sur son
téléphone. Il faut juste une **clé gratuite**.

1. Va sur <https://web3forms.com> → **Create your Form — Free**.
2. Entre `yannickgnagui4@gmail.com`.
3. Copie l'**Access Key** reçue (un long code au format UUID).
4. Ouvre `config.js` et colle-la :

```js
window.CONFIG = {
  web3formsKey: 'ta-cle-ici',
  destinataire: 'yannickgnagui4@gmail.com'
};
```

Dès que la clé est remplie, **tous** les PC (et téléphones) envoient
automatiquement. Sans clé, le site garde le fonctionnement ci-dessous.

## Sur le PC de la personne (autre ordinateur)

| Où est ouverte la page | Ce qui se passe | Expéditeur de l'email |
|---|---|---|
| **Ton PC** (serveur + Outlook) | Envoi **automatique**, sans rien cliquer d'autre | `yannickgnagui4@gmail.com` |
| **Son PC** (pas de serveur) | Sa **messagerie s'ouvre** avec l'email déjà rempli | **son adresse e-mail** |

Sur son PC, elle n'a qu'à cliquer sur **Envoyer** dans sa messagerie : le
message part de **son adresse** vers `yannickgnagui4@gmail.com`. Une
application de messagerie doit être configurée (Outlook, Mail, Gmail…).

## Utilisation

- **En ligne** : ouvre `index.html` (double-clic) ou `demarrer.bat`.
- **Avec le serveur local** : double-clique sur `demarrer.bat` → la carte
  s'ouvre sur <http://127.0.0.1:8081/>.
- Clique sur **Oui 🎁** : l'email part et la carte « Joyeux Noël ! 🎄 » s'affiche.

> Le serveur de la carte utilise le port **8081** pour ne pas gêner celui du
> projet BD (port 8080).

## Tests

```bash
bash test/all      # lint -> serveur -> smoke tests
```

Le workflow GitHub Actions `.github/workflows/ci.yml` exécute ces mêmes tests
à chaque `push` sur `main`/`master` et à chaque pull request.
Voir `test/README.md` pour le détail.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La carte de Noël. |
| `style.css` | L'apparence (nuit de Noël, neige, boutons). |
| `script.js` | Le bouton Non qui fuit, le Oui qui grandit, l'envoi au clic. |
| `config.js` | Destinataire et clé Web3Forms. |
| `send.php` | Envoie l'email (Outlook ou Gmail). |
| `send-outlook.ps1` | Envoi via Outlook. |
| `mail.config.example.php` | Modèle pour l'envoi SMTP Gmail (à copier en `mail.config.php`). |
| `demarrer.bat` | Démarre le serveur local (port 8081) et ouvre la carte. |
| `serveur-cache.vbs` | Démarre le serveur en arrière-plan au démarrage de Windows. |
| `test/` | Tests automatiques + workflow de référence. |
| `.github/workflows/ci.yml` | Intégration continue GitHub Actions. |

## Si aucun email n'arrive

| Symptôme | Solution |
|---|---|
| Sur ton PC, « L'envoi automatique a échoué » | Double-clique sur `demarrer.bat`, puis réessaie. |
| Le lien « Ouvrir ma messagerie » apparaît | Clique dessus : la messagerie s'ouvre avec l'email prêt. |
| Sur son PC, rien ne s'ouvre | Aucune messagerie configurée : elle peut écrire à `yannickgnagui4@gmail.com`. |
| Outlook demande une confirmation | Autorise l'envoi (sécurité Outlook), puis réessaie. |
| Toujours rien | Vérifie les courriers indésirables de `yannickgnagui4@gmail.com`. |

## Sécurité

`mail.config.php` reste sur le PC : il n'est jamais envoyé au navigateur et il
est listé dans `.gitignore`.

## Dépôt GitHub

<https://github.com/YANNICKGNAGUI/joyeux-noel>
