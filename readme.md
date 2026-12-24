# Kuizz

## Quelques Rôles

### Rôle du dossier .vscode

Ce dossier contient les réglages de VS Code propres au projet : extensions recommandées, paramètres de l'éditeur et configurations de débogage. Les réglages partagés sont versionnés, les réglages personnels sont ignorés.

### Rôle du dossier .github

Ce dossier contient la configuration liée à GitHub : les workflows GitHub Actions (tests, build, publication), les modèles d'issues et de pull requests.

- Workflow release.yml: 

Ce workflow construit et publie automatiquement une application Electron sur macOS, Linux et Windows lorsque vous poussez un tag de version, par exemple :

```bash
git tag v1.0.0
git push origin v1.0.0
```

### Rôle du fichier .npmrc

Ce fichier configure le comportement de npm et de pnpm pour le projet (registre, installation des dépendances, etc.). Il ne doit contenir aucun token d'authentification.

### Rôle du fichier .nvmrc

Ce fichier indique la version de Node.js utilisée par le projet. La commande `nvm use` permet de basculer sur cette version.

### Rôle du fichier .editorconfig

Ce fichier définit les règles de base de mise en forme (indentation, encodage, fins de ligne) pour que tous les éditeurs se comportent de la même façon.
