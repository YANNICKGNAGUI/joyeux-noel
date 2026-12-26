# Dossier `test`

Tests automatiques de la carte **Joyeux Noël**. Aucune base de données n'est nécessaire.

## Fichiers

| Fichier | Rôle |
|---|---|
| `lint` | Vérifie les fichiers, les liens HTML, les boutons, l'envoi d'email et les syntaxes (JS + PHP). |
| `run` | Démarre le site pour les tests : PHP si disponible (sert `send.php`), sinon Python (statique). |
| `smoke` | Teste la page réellement servie : boutons, scripts, thème de Noël, confirmation et en-têtes CORS de `send.php`. |
| `all` | Lance **tout** (lint → serveur → smoke) puis arrête le serveur. |
| `ci.yml` | Workflow GitHub Actions de référence. La copie active est `.github/workflows/ci.yml`. |

## Lancer les tests

```bash
# Tous les tests d'un coup
bash test/all

# Ou séparément
bash test/lint
bash test/run      # démarre le serveur en arrière-plan
bash test/smoke
```

Sur Windows, le port par défaut de `test/all` est `8090` afin de ne pas gêner
le serveur d'envoi de la carte (`8081`). Pour changer :

```bash
PORT=9000 bash test/all
```

## Intégration continue

Le workflow `.github/workflows/ci.yml` exécute `lint`, puis `run` + `smoke`
à chaque `push` sur `main`/`master` et à chaque pull request.

`test/ci.yml` est une copie de référence : GitHub ne lit que le dossier
`.github/workflows`, donc c'est ce dernier qui s'exécute réellement.
Le lint vérifie que les deux fichiers restent identiques.
