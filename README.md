# WiFi Analyzer Pro — PWA GitHub Pages

Application web progressive en français pour gérer un inventaire local des équipements du réseau Wi-Fi.

## Déploiement GitHub Pages
1. Décompresser le dossier.
2. Copier **le contenu** du dossier dans la racine du dépôt GitHub (au même niveau que `index.html`).
3. Commit/push les fichiers.
4. Dans GitHub : **Settings → Pages**.
5. Choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis Save.
6. Ouvrir l'URL GitHub Pages en HTTPS depuis Android.
7. Dans Chrome Android : menu ⋮ → **Installer l'application** ou **Ajouter à l'écran d'accueil**.

## Fonctionnalités
- Tableau de bord et profil de la box ZTE F6600P (passerelle initiale 192.168.11.1).
- Inventaire des appareils avec IP, MAC, type, fabricant, notes.
- Marquage connu / à vérifier, recherche, modification et suppression.
- Stockage local dans le navigateur (localStorage).
- Mode PWA hors ligne avec service worker.
- Indicateurs de connectivité fournis par le navigateur lorsqu'ils sont disponibles.
- Raccourci vers la page d'administration du routeur.

## Limite fondamentale des navigateurs
Cette PWA ne réalise **pas** de scan IP, ARP, ping ICMP ou scan de ports du réseau local. Les navigateurs Android interdisent ou restreignent ces opérations pour des raisons de sécurité. La page ne peut donc pas reproduire la liste « appareils connectés » de l'interface de la box.
Pour connaître les appareils réellement connectés, ouvrir l'administration du routeur (adresse configurée, par défaut `http://192.168.11.1`), consulter la liste des clients DHCP/Wi-Fi, puis reporter les informations dans l'inventaire. L'accès à l'administration dépend des identifiants et réglages de la box.
Pour un scan technique complet, utiliser une application Android native ou un agent local autorisé sur le réseau.

## Données et confidentialité
Aucun serveur applicatif ni compte distant. Les informations de l'inventaire sont stockées dans le navigateur de l'appareil. Effacer les données du site ou changer de navigateur peut les supprimer. Export/synchronisation cloud non inclus dans cette version.
