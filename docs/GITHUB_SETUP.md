# Mettre ElecFlow sur GitHub et développer dessus

## Ce qui a déjà été fait

- Dépôt Git initialisé dans le projet
- Premier commit créé avec tout le code (backend, frontend, infrastructure)

---

## 1. Créer le dépôt sur GitHub

1. Allez sur **https://github.com/new**
2. **Repository name** : `ElecFlow` (ou le nom que vous voulez)
3. **Description** (optionnel) : "Application de schémas électriques et validation RGIE"
4. Choisissez **Public**
5. **Ne cochez pas** "Add a README" (vous en avez déjà un)
6. Cliquez sur **Create repository**

---

## 2. Lier votre projet local à GitHub et pousser

Dans le terminal (PowerShell), à la racine du projet `ElecFlow` :

```powershell
cd "c:\Users\binda\Desktop\ElecFlow"

# Remplacer VOTRE_UTILISATEUR par votre nom d'utilisateur GitHub
git remote add origin https://github.com/VOTRE_UTILISATEUR/ElecFlow.git

# Pousser le code (branche master)
git branch -M main
git push -u origin main
```

Si GitHub vous demande de vous connecter, utilisez un **Personal Access Token** (PAT) comme mot de passe :
- GitHub → Settings → Developer settings → Personal access tokens → Generate new token
- Cochez au minimum `repo`, puis utilisez le token à la place du mot de passe.

---

## 3. Configurer votre identité Git (recommandé)

Pour que vos commits affichent le bon nom et email sur GitHub :

```powershell
git config --global user.name "Votre Nom ou Pseudo GitHub"
git config --global user.email "votre-email@example.com"
```

Utilisez de préférence l’email lié à votre compte GitHub.

---

## 4. Développer directement sur Git – workflow au quotidien

### Vérifier l’état des fichiers

```powershell
git status
```

### Enregistrer vos modifications (commit)

```powershell
git add .
git commit -m "Description courte de ce que vous avez changé"
```

### Envoyer sur GitHub (push)

```powershell
git push
```

### Récupérer les dernières modifications (pull)

```powershell
git pull
```

### Travailler sur une nouvelle fonctionnalité (branche)

```powershell
git checkout -b ma-nouvelle-fonctionnalite
# ... vous codez ...
git add .
git commit -m "Ajout de la fonctionnalité X"
git push -u origin ma-nouvelle-fonctionnalite
```

Ensuite sur GitHub : ouvrir une **Pull Request** pour fusionner dans `main`.

---

## 5. Développer dans le cloud avec GitHub Codespaces

Pour développer **directement sur Git** dans le navigateur (comme sur votre capture) :

1. Sur la page du dépôt GitHub : **Code** → **Codespaces** → **Create codespace on main**
2. Un VS Code dans le navigateur s’ouvre, avec votre code déjà cloné
3. Vous modifiez, puis dans le terminal du Codespace :
   - `git add .`
   - `git commit -m "Votre message"`
   - `git push`
4. Les changements sont sur GitHub ; vous pouvez continuer sur votre PC avec `git pull`

---

## Résumé des commandes utiles

| Action              | Commande                    |
|---------------------|-----------------------------|
| Voir l’état         | `git status`                |
| Tout ajouter        | `git add .`                 |
| Commiter            | `git commit -m "Message"`   |
| Envoyer sur GitHub  | `git push`                  |
| Récupérer           | `git pull`                  |
| Nouvelle branche    | `git checkout -b nom-branche` |
