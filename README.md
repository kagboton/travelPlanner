# Puerto Plata entre amis

Site privé pour le voyage. La maquette complète se trouve dans maquette/voyage.html.

1. Utiliser Node 24 et lancer `npm ci`. Copier .env.example vers .env.local.
2. Dans Supabase, exécuter les migrations `supabase/migrations/001_participants.sql` puis `supabase/migrations/002_activities_programme.sql` dans SQL Editor. Si les participants sont déjà configurés, exécuter uniquement la seconde migration avant de lancer la nouvelle version. Laisser le schéma voyage privé. Configurer DATABASE_URL avec la connexion transaction pooler PostgreSQL (TLS, sslmode=verify-full et certificat racine Supabase si nécessaire). Cette connexion reste côté serveur.
3. Dans Authentication, créer le compte de l’organisateur. Renseigner son UUID dans ORGANIZER_USER_ID et son adresse dans ORGANIZER_EMAIL. Renseigner SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY depuis le projet. Configurer l’envoi de courriels Auth et Site URL avec l’origine du site. Dans Authentication → URL Configuration → Redirect URLs, ajouter l’URL complète du retour, par exemple `http://localhost:3000/organisateur/connexion`. Le modèle Magic Link par défaut fonctionne avec ce retour.
4. Définir APP_URL avec la même origine. Lancer `npm run dev`, ouvrir /organisateur et demander le lien. L’organisateur peut aussi confirmer sa présence avec le même profil.
5. Sur Vercel, importer ce dépôt en tant que projet Next.js, saisir les mêmes variables avec les URL HTTPS de production et déployer. Vérifier le build avec `npm run build`.

Depuis Participants, créer un lien par ami. L’activation sur clic ouvre une session. Renouveler un lien révoque les sessions de cet ami. La liste se rafraîchit toutes les quatre secondes lorsqu’elle est visible.
