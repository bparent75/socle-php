# socle-php

Briques PHP réutilisables d'un projet à l'autre.

**PHP 8.2+, sans framework.** Ce dépôt ne contient que ce qui encode une façon de
travailler et qu'aucun paquet existant ne fait à notre place.

## ⚠ Dépôt public : ce qui n'y entre jamais

Ce qui est publié ici l'est **définitivement** — un contenu retiré survit dans les clones,
les forks et les caches. N'y mettez donc jamais :

- un secret, une clé, un jeton, un mot de passe, un sel de site, même « de test » ;
- un identifiant d'hébergement, un login SSH, un nom de serveur, un chemin personnel ;
- une adresse électronique réelle (les exemples prennent `@example.invalid`) ;
- une donnée d'un projet client : nom de client, contenu, capture, jeu de données.

Le socle ne lit aucun secret lui-même : il reçoit `SEL_SITE` et les autres valeurs de
l'application hôte, et ne s'en sert que dans des `hash_hmac`. Rien n'est jamais imprimé
ni journalisé.

**Un crochet de pré-commit refuse ce qui ressemble à une fuite.** À installer après chaque
clone — git ne le fait pas tout seul :

```bash
git config core.hooksPath .githooks
```

Une ligne relue et légitime peut porter le marqueur `socle:vu` pour être acceptée. Les
clés privées, les clés SSH et les jetons de service ne sont **jamais** exemptables.

## Ce qui n'est PAS ici, et pourquoi

Depuis la décision du 13 septembre 2026 — *« si un bon code existe, autant l'utiliser »* —
les briques standard passent par Composer :

| Besoin | Paquet à utiliser |
|---|---|
| QR code | `bacon/bacon-qr-code` — enveloppé par `src/qrcode.php`, voir ci-dessous |
| PDF | `dompdf/dompdf` ou `mpdf/mpdf` |
| Envoi de courriel | `phpmailer/phpmailer` |
| Mise en page des courriels | `src/courriel.php` (2.2) — examinés : MJML (exige Node à l'envoi, ou son API distante, qui recevrait le contenu des messages), Foundation for Emails / Inky (étape de construction, plus maintenu), `pelago/emogrifier` et `tijsverkoyen/css-to-inline-styles` (ils mettent des styles en ligne, ce que le gabarit fait déjà, sans rien apporter à la mise en page). Laravel garde son thème Markdown (qui s'appuie sur `css-to-inline-styles`) |
| Second facteur TOTP | `src/totp.php` (1.9) — soixante lignes éprouvées sur Ipesup Orientation ; `spomky-labs/otphp` ajouterait trois paquets pour le même service |
| Tableur | `phpoffice/phpspreadsheet` |
| Nettoyage d'un HTML saisi | `src/texte_enrichi.php` (2.4) pour un texte court (gras, italique, listes) : une liste blanche de sept balises **sans aucun attribut**, lisible d'un coup d'œil ; `symfony/html-sanitizer` ou HTMLPurifier pour un contenu plus riche (liens, images, tableaux) |

N'ajoutez ici que ce qui n'a pas d'équivalent, et dites pourquoi dans l'en-tête du fichier.

**Une enveloppe de dix lignes autour d'un paquet reste légitime** quand elle évite de
réécrire le même raccordement dans chaque projet : c'est le cas de `src/qrcode.php`, qui
laisse à `bacon/bacon-qr-code` toute l'arithmétique et ne garde que le rendu SVG accessible.

## Contenu

| Fichier | Rôle |
|---|---|
| `src/formats.php` | Français : dates (« lundi 21 septembre 2026 à 14h30 »), heures toujours avec leurs minutes (« 19h00 », `heure_fr`, 2.1), montants en centimes (négatifs compris), nombres (`nombre_fr`, 2.0), accord (`accorder`), initiales, retrait d'accents, adresses lisibles, échappement |
| `src/securite.php` | Session et HTTPS derrière un proxy, jeton CSRF, limitation des tentatives, jetons hachés, liens signés à expiration, liens signés **révocables par version** (`signature_revocable`, 2.0) |
| `src/connexion.php` | Connexion par lien magique et rôles (2.0) : `utilisateur_courant()`, `exiger_connexion()`, `exiger_admin()`, amorçage des admins — voir plus bas |
| `src/parametres.php` | `param()` / `param_definir()` : valeurs modifiables par l'équipe, table `config` (2.0) |
| `src/bd.php` | SQL portable SQLite/MySQL : `sql_insert_ignore()`, `sql_sur_doublon()`, et la migration additive `colonne_assurer()` (2.0) |
| `src/csv.php` | Export CSV pour Excel en français (2.0) : BOM UTF-8, séparateur `;`, cellules-formules neutralisées ; un nombre négatif (« -12,50 ») reste un nombre depuis la 2.1 |
| `src/ical.php` | Export iCal RFC 5545 (2.0) : heures locales Europe/Paris, pliage qui respecte l'UTF-8 |
| `src/courriel.php` | File d'envoi avec reprise, gabarit HTML, et le garde-fou des envois refusés en session SSH |
| `src/rebonds.php` | Courriels non remis (1.8) : avis de non-remise lus en IMAP sans rien marquer lu, échec définitif (5.x.x) ou temporaire (4.x.x), rapprochés du courriel parti, adresse en échec jusqu'à vérification |
| `src/journal.php` | Journal d'audit |
| `src/cron.php` | Surveillance de la tâche planifiée (2.1) : témoin de passage `cron_temoin()`, et `cron_surveiller()` qui écrit à l'équipe si elle se tait — voir plus bas |
| `src/flash.php` | Messages flash (2.1) : `flash('ok', '…')` avant une redirection, `afficher_flashs()` sur la page suivante |
| `src/validation.php` | Validation de formulaire (2.1) : `formulaire_valider()` contrôle, convertit (montant en centimes, date en AAAA-MM-JJ…) et rend les messages en français ; `formulaire_erreur()` / `formulaire_aria()` pour les afficher accessibles |
| `src/image.php` | Image téléversée (2.1) : `image_recevoir($_FILES['photo'], $dossier)` — type lu dans le contenu, réencodage GD (métadonnées et charges glissées éliminées), réduction, nom tiré au hasard |
| `src/qrcode.php` | `qr_svg()` : un QR code en SVG en ligne, accessible. L'encodage vient de `bacon/bacon-qr-code` |
| `src/porte_demo.php` | Rideau par mot de passe sur un site en construction, et interdiction d'indexation |
| `src/totp.php` | Second facteur TOTP, RFC 6238 (1.9) : secret, code à six chiffres, vérification à fenêtre ±30 s, adresse `otpauth://` à donner à `qr_svg()`. Fonctions gardées par `function_exists` tant qu'Ipesup Orientation porte sa propre copie. **2.2** : secret d'un compte chiffré (AES-256-GCM, `CLE_CHIFFREMENT`), anti-rejeu, enrôlement confirmé par un premier code, reprise d'un secret existant |
| `src/authentification.php` | Authentification (2.2, règles simplifiées en 2.3) : premier facteur (mot de passe ou lien), second facteur, navigateur de confiance, session (une heure d'inactivité, durée maximale), second facteur obligatoire par rôle avec délai de grâce, vérification récente pour la sécurité du compte, réinitialisation — voir plus bas |
| `src/mot_de_passe.php` | Mot de passe (2.2) : règles (12 caractères, aucune règle de composition, fuites connues), Argon2id, vérification à durée constante |
| `src/session_durable.php` | Navigateur de confiance (2.3 ; « rester connecté » en 2.2) : un cookie par navigateur, sélecteur / validateur, révocable, 30 jours sans code ; « rester connecté » par rôle en option (2.5, `appareil_*`) |
| `src/codes_secours.php` | Codes de secours du second facteur (2.2) : dix codes à usage unique, hachés |
| `src/webauthn.php` | Clés d'accès / passkeys (2.2) : enregistrement, connexion sans adresse, second facteur, vérification renforcée. Active seulement si le projet installe `web-auth/webauthn-lib` (~5.3) |
| `actifs/webauthn.js` | Côté navigateur des clés d'accès (2.2), sans dépendance : à copier dans les actifs du projet |
| `src/texte_enrichi.php` | Texte enrichi court (2.4) : `texte_enrichi_nettoyer()` réduit le HTML reçu à p, br, strong, em, ul, ol, li sans attribut, `texte_enrichi_html()` le montre (ou met en forme un ancien texte brut), `texte_enrichi_vide()` — voir plus bas |
| `actifs/mini-editeur.js`, `actifs/mini-editeur.css` | Mini éditeur (2.4) : un `<textarea data-mini-editeur>` devient une zone avec gras, italique, listes ; sans dépendance, à copier dans les actifs du projet |
| `actifs/fenetre-documents.js`, `actifs/fenetre-documents.css` | Fenêtre de documents (2.11) : des PDF ou des photos affichés dans une fenêtre, sans téléchargement, avec un pied pour décider ; sans dépendance, à copier dans les actifs du projet |
| `sql/` | Les tables dont ces briques ont besoin, en SQLite et en MySQL |

Chaque fichier indique en tête ce qu'il attend de l'application hôte (fonction `bd()`,
constante `SEL_SITE`, etc.). Aucun n'impose de structure de projet.

### Points d'extension

Le socle s'adapte au projet plutôt que l'inverse :

| Attente | Effet |
|---|---|
| Fonction `param(string $cle, string $defaut)` | Consultée avant les constantes : permet de rendre une valeur modifiable par l'équipe (adresse de contact, nom de marque) au lieu de la figer. Depuis la 2.0 le socle la fournit (`src/parametres.php`, table `config`) ; un projet qui a la sienne la garde (gardes `function_exists`) |
| Constante `NOM_SESSION` | Nom du cookie de session, sans avoir à le passer à chaque appel |
| Constante `CHEMIN_SESSION` (2.0) | Chemin du cookie de session (« /calendrier/ » pour un site en sous-répertoire) ; « / » à défaut. Aussi en second paramètre de `demarrer_session()` |
| Constante `ADMINS_AMORCAGE` (2.0) | Comptes administrateurs créés s'ils n'existent pas (`amorcer_admins()`) : liste d'adresses, ou tableau adresse => nom. Les adresses en `example.invalid` (modèle recopié) sont ignorées |
| Constantes `DUREE_LIEN_MAGIQUE`, `URL_CONNEXION` (2.0) | Durée du lien de connexion (1800 s à défaut) et page qui le reçoit (`URL_BASE . '/connexion.php'` à défaut) |
| Constantes `MARQUE_NOM`, `MARQUE_BLEU`, `CONTACT_COURRIEL` | Habillage des courriels |
| Constante `ALERTE_COURRIEL` (2.1) | Destinataire des alertes de `cron_surveiller()` ; `CONTACT_COURRIEL` à défaut |
| Constantes `MARQUE_ACCENT`, `MARQUE_BLEU_CLAIR` (1.7) | Couleur des boutons d'accent (défaut `#D03C0E` depuis la 2.2 : l'ancien `#E74310` ne portait pas le texte blanc à 4,5:1) et filet des encadrés (défaut : `MARQUE_BLEU`) |
| Constante `COURRIEL_THEME`, fonction `courriel_theme_projet()` (2.2) | **Identité visuelle des courriels du projet** : marque, logo (adresse https absolue d'une image du site, dimensions, variante sombre), couleurs (bandeau, boutons, titres, liens, texte, fonds, encadrés) et leurs équivalents en mode sombre, pile de polices et police web, pied (site, adresse postale, phrase, contact). La constante pour ce qui est fixe, la fonction pour ce que l'équipe règle à l'écran (logo téléversé, couleur principale) ; la fonction passe devant. Valeurs vérifiées : hexa, https, polices sans guillemet — un thème lu en base n'injecte rien. Sans thème, l'habillage historique est inchangé. Détail des clés dans l'en-tête de `courriel_theme()`. `couleur_melange()` calcule les déclinaisons d'une charte comme le `color-mix()` de sa feuille de style |
| Mise en page `courriel_gabarit()` (2.2) | Bandeau au logo, titre, contenu, pied : tableaux, styles en ligne, 600 px (fixés aussi pour Outlook), bouton lisible sous Outlook, mode sombre déclaré (`color-scheme`, `prefers-color-scheme` pour Apple Mail/iOS, `data-ogsc` pour Outlook.com), texte de remplacement du logo aux couleurs du bandeau. `courriel_html()` y verse le corps balisé ; un projet qui compose son propre HTML l'y verse aussi |
| Version texte (2.2) | Envoyée avec le même pied que le HTML (sous « -- ») ; l'option `texte` d'un message la fournit à la place de celle tirée du corps |
| Constante `EMAIL_EXPEDITEUR_TECHNIQUE` | Adresse « ne pas répondre » des seuls messages techniques (`expediteur_technique()`, à passer en paramètre `$expediteur` de `filer_courriel`) ; `EMAIL_EXPEDITEUR` reste l'adresse humaine |
| Colonnes `repondre_a`, `copie` (1.5) | Reply-To et Cc propres à un message (deux derniers paramètres de `filer_courriel`), par exemple la personne de l'équipe qui a rédigé un envoi groupé. Depuis la 1.6, `copie` accepte plusieurs adresses séparées par des virgules (une famille dans un seul message) : passer la colonne en `TEXT`. Facultatives : sans elles, la file fonctionne comme avant tant qu'on ne les utilise pas |
| Colonne `options` (1.7) | Habillage propre à un message (dernier paramètre de `filer_courriel`, en JSON) : texte d'aperçu masqué, logo et illustration **intégrés au message** (pièces jointes en ligne `cid:`, fichiers locaux PNG/JPEG/GIF d'1 Mo au plus), boutons de couleur d'accent, texte du bandeau, pied et adresse de contact du pied, nom d'expéditeur. Facultative, comme les deux précédentes. Détail dans l'en-tête de `courriel_html()`. Depuis la 1.7.1, l'identifiant du message (Message-ID) porte le domaine de l'expéditeur, plus le nom du serveur. **Pièces jointes** (2.9) : option `pieces`, une liste de `chemin`, `nom`, `type`, `dans_message` (une image montrée sous le texte) ; PHPMailer requis, 15 Mo au plus en tout, les fichiers doivent rester sur le serveur jusqu'au départ ; une pièce introuvable fait échouer l'envoi. Détail : `courriel_pieces()`. **Mise en forme** (2.10) : option `corps_html`, le HTML du mini éditeur (voir « Texte enrichi ») |
| Balisage du corps (1.7) | Le texte reste la référence ; quelques conventions l'habillent en HTML et disparaissent de la version texte (`courriel_texte()`) : `Libellé : https://…` seul sur sa ligne = bouton qui porte ce libellé, `# ` = intertitre, lignes `- ` = encadré à puces (titre avant, note après), `> ` = note discrète, `---` = filet, et dans le texte `[texte](https://…)`, `**gras**`, `*italique*`. Typographie française (espaces insécables) appliquée au rendu |
| Colonnes `message_id`, `rebond_le` (1.8) | L'identifiant (Message-ID) de chaque message remis est noté dans `message_id` ; un avis de non-remise qui le cite retrouve ainsi le courriel exact, marqué dans `rebond_le`. Facultatives : sans elles, rien n'est noté et le rapprochement se fait par l'adresse et la date. **Sur une base existante, le projet les ajoute lui-même** (`ALTER TABLE notification ADD COLUMN …`), avec un index sur `message_id` : `sql/` ne le fait pas, il s'exécute avant les migrations du projet |
| Constante `REBONDS_IMAP_HOTE` (1.8) | Active la lecture des avis de non-remise (`rebonds_relever()`, à appeler par la tâche planifiée). Compte et mot de passe : ceux du SMTP, sauf `REBONDS_IMAP_UTILISATEUR` / `REBONDS_IMAP_MOT_DE_PASSE` ; `REBONDS_IMAP_PORT` (993), `REBONDS_IMAP_BOITE` (INBOX), `REBONDS_JOURS` (10 jours relus). Extension `imap` requise |
| Constantes `SMTP_HOTE`, `SMTP_PORT`, `SMTP_UTILISATEUR`, `SMTP_MOT_DE_PASSE` | Envoi par SMTP (PHPMailer) au lieu du `mail()` de l'hébergement — indispensable quand le SPF du domaine ne cite pas l'hébergeur ; port 465 = TLS implicite, sinon STARTTLS |
| `porte_demo(['entete_html' => …, 'css' => …, 'titre' => …])` | Logo et feuille de style du projet sur l'écran d'accès |

### Pourquoi ce dépôt est public

Un projet qui dépend d'un dépôt privé n'est pas transmissible : `composer install` échoue
chez qui n'y a pas accès. Le socle ne contient ni secret ni logique métier — le rendre
public est ce qui garde transférables les projets qui s'en servent.

## Utilisation

Trois façons, par ordre de préférence :

1. **Composer**. Le dépôt étant public, aucune clé n'est nécessaire :
   ```json
   { "repositories": [{ "type": "vcs", "url": "https://github.com/bparent75/socle-php.git",
                        "no-api": true }],
     "require": { "bparent75/socle-php": "^2.1" } }
   ```

2. **Sous-module git** : `git submodule add https://github.com/bparent75/socle-php.git socle`

3. **Copie**, en notant la version reprise dans le `CLAUDE.md` du projet. Le plus simple,
   et acceptable tant que le socle bouge peu — mais il faut alors répercuter les
   corrections à la main.

## Courriels non remis (1.8)

Un serveur qui refuse un message (boîte inexistante, domaine inconnu…) renvoie un **avis de
non-remise** à l'adresse d'enveloppe, c'est-à-dire au compte SMTP. `rebonds_relever()` lit ces
avis dans cette boîte par IMAP, **en lecture seule** (rien n'est marqué lu, déplacé ni supprimé),
lit leur partie normalisée (RFC 3464 : `Final-Recipient`, `Action`, `Status`, `Diagnostic-Code`)
et note chaque échec dans la table `rebond`.

- **Gravité** : `definitif` pour un code 5.x.x (le serveur ne réessaiera pas : l'adresse est à
  vérifier), `temporaire` pour un code 4.x.x ou un avis de retard. Un abandon sur un code 4.x.x
  marque le courriel non remis sans mettre l'adresse en cause.
- **Rapprochement** : par l'identifiant du message d'origine, que l'avis cite et que la file a
  noté (`message_id`) ; à défaut, le dernier courriel parti vers l'adresse (destinataire ou copie).
- **Ce que le projet en fait** lui revient : `rebonds_relever()` rend les retours nouveaux (alerte,
  équipe prévenue), `rebond_actif($adresse)` dit si une adresse est en échec définitif (retenir les
  envois suivants), `rebonds_lever($adresse)` note qu'elle a été vérifiée. Le socle ne journalise
  rien et n'écrit que `rebond` et `notification.rebond_le`.
- **Le DNS ne suffit pas** : une adresse dont le domaine existe mais dont la boîte n'existe pas
  (5.1.1) ne se révèle que par un avis.
- **Piège OVH** : le nœud SSH d'un mutualisé ne sort pas (IMAP comme SMTP). Un essai de
  connexion se fait depuis la tâche planifiée ou une page, jamais depuis une session SSH.

## Connexion par lien magique et rôles (2.0)

La brique était réécrite dans cinq projets ; ses décisions sont figées dans
`src/connexion.php` : aucun mot de passe (un lien à usage unique, 30 minutes, envoyé
par courriel), jeton haché en base (jamais en clair), réponse identique que l'adresse
soit connue ou non, anti-abus **en base** par adresse et par appelant (jamais en
session), consommation **atomique** du jeton, identifiant de session régénéré.

Page de connexion type :

```php
if (($_POST['action'] ?? '') === 'demander') {
    verifier_csrf();
    $ok = lien_magique_envoyer((string)($_POST['courriel'] ?? ''));
    $message = $ok ? 'Si cette adresse est connue, un lien vient de lui être envoyé.'
                   : 'Trop de demandes : réessayez dans un quart d’heure.';
}
if (isset($_GET['jeton']) && lien_magique_consommer((string)$_GET['jeton']) !== null) {
    header('Location: index.php');
    exit;
}
```

Chaque page privée commence par `exiger_connexion()`, `exiger_role('equipe')` ou
`exiger_admin()` (le rôle `admin` passe partout ; les autres valeurs appartiennent au
projet). `dernier_admin_actif()` empêche de désactiver le dernier compte
d'administration. Un projet à rôles multiples ou par saison garde sa propre
implémentation : toutes ces fonctions sont gardées par `function_exists`.

## Authentification : mot de passe, second facteur, navigateur de confiance (2.2, 2.3, 2.5)

La cible commune des projets (spécification d'octobre 2026, règles simplifiées en 2.3) :
**première connexion par lien**, puis **mot de passe** ; **second facteur** (application
TOTP ou clé d'accès, et codes de secours) obligatoire pour les rôles déclarés ; session
fermée après **une heure d'inactivité** ; **navigateur de confiance 30 jours** : le code n'y
est plus redemandé, le mot de passe si. Plus de « rester connecté » ni de vérification
renforcée sur les pages : la **vérification récente** (15 min) ne garde que la sécurité du
compte. **« Rester connecté » revient en option en 2.5** (D18, 20 novembre 2026), rôle par rôle :
voir plus bas. Règles figées :

- `$_SESSION['utilisateur_id']` n'est posé qu'une fois l'authentification **complète** ;
  l'état intermédiaire vit sous `auth_en_attente` (10 min). Le lien remplace le mot de passe,
  jamais le second facteur ; le navigateur de confiance remplace le second facteur, jamais le
  mot de passe.
- Limitation par **échecs**, en base, par compte et par appelant (`echecs_depasses()`,
  `echec_noter()`), avec attente : jamais de verrouillage définitif.
- Un admin n'est jamais verrouillé dehors : l'enrôlement obligatoire vient après la
  connexion, avec un délai de grâce (`param('auth_echeance_2fa')`, 7 jours à défaut).
- Avis par courriel : mot de passe changé, second facteur activé, retiré ou réinitialisé,
  code de secours utilisé, échecs répétés, cookie de confiance présenté avec une fausse clé.

Indépendant de la table des comptes : le projet la déclare, tout le reste va dans les
tables `auth_*` (voir `sql/`).

| Constante | Rôle |
|---|---|
| `AUTH_TABLE_COMPTES`, `AUTH_COLONNE_COURRIEL`, `AUTH_COLONNE_ACTIF` | Table des comptes du projet (`utilisateur`, `courriel`, `actif` à défaut ; colonne « actif » vide : tout compte est actif) |
| `ROLES_2FA_OBLIGATOIRE` | Rôles tenus au second facteur (`['admin']` à défaut) |
| `CLE_CHIFFREMENT` | 64 caractères hexadécimaux, dans `secrets.php`, **distincte de `SEL_SITE`** : chiffre les secrets TOTP |
| `AUTH_URL_SECOND_FACTEUR`, `AUTH_URL_ENROLEMENT`, `AUTH_URL_VERIFICATION` | Pages du projet (`/second-facteur.php`, `/securite.php`, `/verification.php` à défaut) |
| `AUTH_INACTIVITE`, `AUTH_DUREE_MAX`, `AUTH_VERIFICATION_RECENTE` | 1 h (2 h jusqu'à la 2.2), 12 h, 15 min à défaut (secondes) |
| `DUREE_SESSION_DURABLE`, `NOM_COOKIE_DURABLE` | Navigateur de confiance : 30 jours ; `NOM_SESSION . '_durable'` (préfixé `__Host-` en HTTPS). Noms gardés de la 2.2 |
| `AUTH_RESTER_CONNECTE`, `AUTH_COLONNE_ROLE` | **2.5, facultatif.** Case « Rester connecté » par rôle : `['admin' => [5 * 3600, 12 * 3600], '*' => [30 * 86400, 90 * 86400]]` = [inactivité, durée maximale] en secondes ; colonne du rôle (`role` à défaut). Sans la constante, la case ne fait rien (D17). Exige la colonne `auth_session_durable.inactivite` (voir plus bas) |
| `AUTH_VERIFIER_FUITES` | `false` pour ne pas interroger Have I Been Pwned (tests, poste sans réseau) |
| `WEBAUTHN_RP_ID`, `WEBAUTHN_ORIGINES` | Hôte des clés d'accès et origines admises (l'hôte et l'origine d'`URL_BASE` à défaut). Une clé est liée à l'hôte : changer de domaine les perd |

Connexion type :

```php
// Dans utilisateur_courant() du projet, une fois par requête :
$id = auth_session_controler();      // une heure d'inactivité, 12 h au plus

// Formulaire adresse + mot de passe :
verifier_csrf();
$r = auth_mot_de_passe($_POST['courriel'], $_POST['mdp']);
// « connecte » (navigateur de confiance, ou pas de second facteur) | « second_facteur »
// (→ page du code) | « refus » | « limite »

// Lien du courriel : la page affiche un bouton ; au POST seulement (antivirus de messagerie) :
$id = lien_magique_utiliser($_POST['jeton']);   // ou la consommation propre au projet
if ($id !== null) $r = auth_premier_facteur($id, 'lien');

// Page du code, case « Ne plus demander sur ce navigateur pendant 30 jours » cochée par défaut :
$r = auth_second_facteur('totp' | 'secours', $code, isset($_POST['confiance']));   // puis auth_retour()

// En tête d'une page d'admin :
exiger_2fa_si_obligatoire($u['id'], $u['role']);
// Avant de toucher à la sécurité du compte (mot de passe, second facteur, clés) :
exiger_verification_recente();       // la page de vérification appelle auth_verifier('mdp', …)
```

« Rester connecté » (2.5, option) : le troisième argument de `auth_mot_de_passe()` et de
`auth_premier_facteur()` est la case ; `auth_second_facteur()` la reprend à défaut d'un
quatrième argument (`$rester`). Avec `AUTH_RESTER_CONNECTE`, l'appareil est retenu dans
`auth_session_durable` (colonne `inactivite` non nulle, cookie `NOM_SESSION . '_appareil'`,
distinct de celui de la confiance) : la session tient tant que l'appareil sert au moins une fois
par durée d'inactivité, jusqu'à la durée maximale, **même navigateur fermé** (le cookie la
rouvre, avec les facteurs d'origine, sans vérification récente). La session vaut ce que vaut sa
ligne : « Retirer » (`durable_revoquer()`), mot de passe changé, « Déconnecter les autres
appareils » la ferment aussitôt ; la déconnexion arrête l'appareil, pas la confiance du
navigateur. Mise à niveau d'un projet qui active l'option :
`ALTER TABLE auth_session_durable ADD COLUMN inactivite INT NULL`. Un projet qui ne l'active
pas n'a rien à faire : la colonne n'est jamais nommée.

Clés d'accès (`composer require "web-auth/webauthn-lib:~5.3"`, le moteur de
`laravel/passkeys`) : la page envoie au navigateur `cle_options_creation($id, $courriel)`
ou `cle_options_connexion($id ?)`, `actifs/webauthn.js` appelle l'appareil
(`socleCle.creer()`, `socleCle.obtenir()`, `socleCle.autoremplir()` pour le champ adresse
marqué `autocomplete="username webauthn"`), et la réponse revient en POST à
`cle_enregistrer()`, `auth_cle_acces()` (connexion complète : une clé vaut les deux
facteurs), `auth_second_facteur('cle', …)` ou `auth_verifier('cle', …)`. Les tests les
vérifient avec un authentificateur logiciel (clé EC P-256 d'OpenSSL) quand la bibliothèque
est installée (`require-dev`) ; sans elle, la section est ignorée.

Enrôlement : montrer `qr_svg(totp_uri($courriel, $secret, MARQUE_NOM))` avec
`$secret = totp_secret_nouveau()` gardé en session, puis `totp_enroler($id, $secret, $code)`
rend les dix codes de secours à afficher **une seule fois** ; ce navigateur devient de
confiance. Page Sécurité : `mdp_erreur()` / `mdp_definir()`, `codes_secours_generer()`,
`durables_lister()` et `durable_revoquer()` (navigateurs de confiance), `auth_fermer_autres_sessions()`
(« Déconnecter les autres appareils » : sessions ouvertes et confiance des autres navigateurs,
la date est notée par compte et `auth_session_controler()` ferme toute session plus
ancienne ; appelée aussi au changement de mot de passe et à la réinitialisation). Perte de tous les facteurs : `auth_reinitialiser_2fa($id, $admin)`
(un autre admin, après sa propre vérification récente) ou une commande serveur du
projet pour le dernier admin — jamais un simple courriel. Migration d'un secret déjà
enrôlé en clair : `totp_reprendre_secret()`, personne n'a à rescanner.

## Cron, flash, formulaires, images (2.1)

**Heures : « 19h00 », jamais « 19h ».** Décision du 30 octobre 2026 (chantier 4.4) : les
minutes s'écrivent toujours, sur deux chiffres. `date_fr()` la suit depuis la 2.1 (« à 14h00 »
au lieu de « à 14h ») ; `heure_fr('19:00')` met en forme une heure d'horaire, sans fuseau,
comme les copies du calendrier et des inscriptions qu'elle a vocation à remplacer. Dans le
même lot : `euros()` écrit enfin un montant négatif (« -10,50 € », il donnait « -10,-50 € »),
et `nombre_fr($n, 0)` ne mange plus les zéros de la partie entière (« 40 », il donnait « 4 »).
Enfin `csv_cellule()` laisse passer un nombre négatif seul (« -12,50 », « -1 080 ») : préfixé
d'une apostrophe, il devenait du texte que le tableur n'additionne plus. Tout autre contenu
commençant par `-`, et tout `+` (« +33… » reste un numéro), reste neutralisé.

**Surveillance du cron.** Une tâche planifiée de mutualisé peut s'arrêter sans bruit (chemin
PHP changé, tâche désactivée) : la file de courriels ne part plus, et on le découvre des
semaines après. En tête de `cron.php`, `cron_temoin()` note le passage (clé
`cron_dernier_passage` de la table `config`, celle que lisent déjà les écrans des inscriptions).
Dans une page que l'équipe ouvre souvent, `cron_surveiller('cron', 2 * 3600)` écrit à
`ALERTE_COURRIEL` si la tâche se tait depuis plus de deux heures : envoi immédiat (la file ne
partirait pas, puisque c'est le cron qui la traite), **une seule fois par épisode** de silence,
réclamé par un `UPDATE` conditionnel pour que deux requêtes simultanées n'écrivent pas deux
fois. Une tâche qui n'a jamais tourné n'alerte pas (copie locale) ; `cron_situation()` la dit
en retard, pour que l'écran affiche « jamais ». Plusieurs tâches se suivent par leur nom
(`cron_temoin('rebonds')`). Libris garde son suivi plus fin (début et fin de passage, au journal).

**Messages flash.** `flash($type, $texte)` puis `afficher_flashs()` : même forme que la copie
de la nouvelle identité ; une valeur texte seule (forme du site de Tristan) est encore lue.
Une erreur est annoncée par `role="alert"`, le reste par `role="status"`.

**Validation de formulaire.** Les règles tiennent sur une ligne par champ ; l'exemple complet
est en tête de `src/validation.php`. Ce qu'il faut savoir : un montant se lit comme une
chaîne et sort **en centimes** (`0,29` donne 29, jamais 28,999…) ; `min:`/`max:` portent sur
la longueur d'un texte, la valeur d'un nombre (en euros pour un montant), la borne d'une date ;
un champ absent des règles n'est **jamais** rendu (pas d'écriture en base d'un champ que le
formulaire n'était pas censé envoyer) ; la saisie fautive est rendue telle quelle pour être
réaffichée. Les noms sont préfixés `formulaire_` : `valider()` existe déjà ailleurs.

**Image téléversée.** `image_recevoir($_FILES['photo'] ?? [], $dossier, ['max_largeur' => 1200])`
rend `['ok', 'erreur', 'nom', 'chemin', 'largeur', 'hauteur', 'type']`. Le type est lu dans le
contenu (fileinfo et getimagesize doivent concorder) ; l'image est toujours décodée puis
réencodée par GD, ce qui élimine la position GPS d'une photo de téléphone comme un script
glissé dans un fichier polyglotte ; SVG refusé ; taille en pixels bornée **avant** décodage ;
photo redressée selon son drapeau EXIF ; nom tiré au hasard. `image_enregistrer()` fait le
même travail sur un fichier déjà présent (import, tests). Les inscriptions ont leur propre
`image_televersee()`, d'où un autre nom ici.

## Texte enrichi et mini éditeur (2.4)

Pour un texte court que l'équipe met en forme — compte rendu de séance, note, consigne —
sans traitement de texte. Écrit pour Libris le 20 novembre 2026, générique dès l'origine.

```php
$html = texte_enrichi_nettoyer($_POST['compte_rendu'] ?? '');   // à l'enregistrement ; '' si rien de lisible
echo '<div class="texte-enrichi">' . texte_enrichi_html($valeur) . '</div>';   // à l'affichage, sans h()
echo '<textarea id="cr" name="compte_rendu" data-mini-editeur placeholder="…">'
   . h(texte_enrichi_html($valeur)) . '</textarea>';                            // dans le formulaire
```

**Le serveur seul protège.** Le script du navigateur n'est qu'un confort : la valeur reçue
est réduite à `p`, `br`, `strong`, `em`, `ul`, `ol`, `li` **sans aucun attribut** (ni lien,
ni style, ni classe), reconstruite nœud par nœud, le texte échappé ; script, style, SVG,
cadres, images et formulaires partent avec leur contenu, une balise inconnue est défaite et
son texte gardé. Renettoyée à l'affichage par `texte_enrichi_html()`, qui accepte aussi un
texte brut saisi avant l'éditeur (une ligne = un paragraphe, des lignes « - » = une liste).
Extension `dom` requise (présente dans toute installation courante de PHP).

**L'éditeur** : barre Gras, Italique, Liste à puces, Liste numérotée, Effacer la mise en
forme ; ⌘B / Ctrl+B, ⌘I / Ctrl+I ; « - » puis espace ouvre une liste, « 1. » une liste
numérotée ; collage en texte brut. Sans JavaScript, le textarea sert tel quel. Les deux
fichiers d'`actifs/` se copient dans le projet, par exemple dans `deploy.sh` après
`composer install` :

```bash
for f in mini-editeur.js mini-editeur.css; do
    cmp -s "vendor/bparent75/socle-php/actifs/$f" "actifs/$f" || cp "vendor/bparent75/socle-php/actifs/$f" "actifs/$f"
done
```

Couleurs lues dans les variables CSS de la page (`--bord`, `--carte`, `--surface`, `--encre`,
`--encre-douce`, `--titre`, `--lien`, `--bleu-clair`, `--bleu-pale`), avec repli ; un projet
aux jetons nommés autrement les relie sur `.mini-editeur` sans toucher au fichier.

**Par courriel (2.10)** : le corps reste du texte (version texte du message, historique, aperçus), la mise en
forme voyage dans l'option `corps_html`, renettoyée à l'envoi. Une adresse écrite dans le texte devient un lien.

```php
$html = texte_enrichi_nettoyer($_POST['corps'] ?? '', true);   // true : garde les lignes vides entre paragraphes
filer_courriel($a, $sujet, texte_enrichi_texte($html), options: ['corps_html' => $html]);
```

## Vue d'agenda (2.6 à 2.8)

`src/vue_agenda.php` dessine un agenda à partir des événements du projet : **une semaine en grille horaire**
(`vue_agenda_semaine()`) et **un mois en tableau** (`vue_agenda_mois()`). Repris du calendrier d'ATEA : colonnes par
jour, blocs posés à leur heure, chevauchements côte à côte par groupe (`vue_agenda_couloirs()`), ligne de l'heure,
journées marquées (fermeture, vacances), en-têtes collés en haut, défilement horizontal sur un téléphone.

```php
echo vue_agenda_semaine([
    ['jour' => '2026-12-08', 'debut' => '17:30', 'fin' => '18:00', 'titre' => 'Oral blanc', 'detail' => 'Lou F.',
     'couleur' => '#1961AC', 'url' => 'oral.php?id=12'],
], ['jours' => vue_agenda_periode('semaine', '2026-12-08')['jours'], 'aujourdhui' => '2026-12-08', 'maintenant' => '14:05',
    'creer' => fn(string $jour): ?string => '#ajout']);    // un <dialog id="ajout"> rempli au clic
```

Un événement : `jour`, `debut`, `fin` (heures locales), `titre`, `detail`, `infobulle`, `classe`, `couleur` (`#RRGGBB`),
`url`, et `html` — un fragment **déjà sûr** (un bouton, un petit formulaire) : le bloc devient alors une boîte dont seul
le titre est un lien. Les textes sont échappés ; un jour, des heures ou une couleur invalides écartent l'événement.

**Clic pour créer** (`actifs/vue-agenda.js`) : sur une colonne dont `creer` donne une cible, un repère « + 14h15 » suit la
souris au pas choisi (`pas`, 15 minutes) ; le clic ouvre le `<dialog>` « #id » en remplissant ses champs
`data-vue-agenda="jour|debut|fin|libelle-jour"` (la fin : le début plus `data-duree` minutes), ou mène à une adresse avec
`heure=HH:MM`. Sans JavaScript, rien ne se crée au clic : garder un formulaire ordinaire à côté.

**Modifier et étirer (2.7)** — trois clés de plus pour un événement de la semaine :

- `fond` : un bloc en pleine largeur, sous les autres (une disponibilité sous les rendez-vous pris dedans). Le jour où
  il partage la colonne, les autres événements prennent la droite (option `retrait_fonds`, 40 % par défaut) et
  l'étiquette du fond reste lisible à gauche ;
- `ouvrir` : « #id » d'un `<dialog>` que le bloc ouvre au clic, à Entrée ou à Espace (`role="button"`) ;
- `etirable` : une poignée en bas du bloc l'allonge ou le raccourcit au pas de la grille (« jusqu'à 19h45 »), puis ouvre
  son dialogue avec la nouvelle fin dans le champ `data-vue-agenda="fin"` ; l'événement `vue-agenda:etire` part aussi.

**Déplacer (2.8)** — `deplacable` (avec `ouvrir`) : le bloc se fait glisser à la souris ou au stylet vers un autre jour ou
une autre heure de la semaine, au pas de la grille ; un fantôme montre l'heure et le jour visés. Au lâcher, son dialogue
s'ouvre avec `data-vue-agenda="jour|debut|fin"` remplis (et `libelle-jour`) ; l'événement `vue-agenda:deplace` part aussi.
Fermé sans envoi, rien n'a bougé : le serveur seul déplace. Au doigt, la page défile et le clic ouvre le dialogue tel
quel, qui doit donc porter un formulaire suffisant. Écrit pour déplacer un oral blanc dans Libris (6 décembre 2026).

Et **glisser pour créer** : sur une colonne qui porte `creer`, un glisser trace la plage (« 14h15 – 15h30 ») et remplit
le début et la fin du dialogue (ou `heure=` et `fin=` dans l'adresse). Souris et tactile : un glisser du doigt qui fait
défiler la page ne crée rien.

`vue_agenda_periode('semaine'|'mois', $jour)` donne les bornes, les jours, la période précédente et la suivante et un
titre (« Semaine du 30 novembre au 6 décembre 2026 », « Décembre 2026 »). Les deux actifs se recopient comme ceux du mini
éditeur :

```bash
for f in mini-editeur.js mini-editeur.css vue-agenda.js vue-agenda.css; do
    cmp -s "vendor/bparent75/socle-php/actifs/$f" "actifs/$f" || cp "vendor/bparent75/socle-php/actifs/$f" "actifs/$f"
done
```

## Fenêtre de documents (2.11)

Pour regarder un PDF ou une photo sans le télécharger, seul ou à côté d'un autre, et décider dans la même fenêtre
(comparer deux pièces, puis valider). Un bouton `data-fenetre-documents="ID"` ouvre le `<dialog class="fenetre-documents">`
de ce numéro ; le balisage complet est en tête d'`actifs/fenetre-documents.js`. Les documents ne sont demandés qu'à
l'ouverture et retirés à la fermeture. Écrit pour le contrôle de pièces des intervenants de l'ATEA (1er janvier 2027).

**À faire côté serveur** : l'adresse d'aperçu vérifie les mêmes droits que le téléchargement et répond avec
`Content-Disposition: inline`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy: frame-ancestors 'self'`,
`X-Content-Type-Options: nosniff` et, pour une pièce personnelle, `Cache-Control: no-store, private`. Ne desserrer
l'interdiction d'encadrement que pour cette réponse, jamais pour tout le site. Garder un lien de téléchargement dans la
légende : un téléphone peut n'afficher que la première page d'un PDF.

Les deux actifs se recopient comme ceux du mini éditeur.

## Harnais de vérification locale : `outils/` (2.0)

Pour les postes sans PHP (PHP-WASM). Publié une fois ici, au lieu de trois copies
reliées par chemins relatifs entre dépôts :

```bash
(cd outils && npm install)      # une fois par clone (versions épinglées)
node outils/executer-cli.mjs tests.php                      # depuis le socle
RACINE="$(pwd)" node vendor/bparent75/socle-php/outils/executer-cli.mjs tests.php   # depuis un projet
node outils/lint.js src/*.php   # syntaxe seule (php-parser), rapide
```

`outils/banc.php` publie `verifie()`, `titre()` et `bilan()` pour les `tests.php` des
projets. Le lanceur ne monte **que la racine du projet** et sort explicitement — les
deux causes de la panne du 16 septembre 2026 (chargement suspendu par le montage du
disque entier, boucle d'événements jamais rendue). La vérification qui fait foi reste
`php tests.php` sur le serveur.

## Tests

```bash
php tests.php                           # sur un poste avec PHP
node outils/executer-cli.mjs tests.php  # sans PHP (PHP-WASM, voir ci-dessus)
```

337 contrôles sans `bacon/bacon-qr-code` ni `web-auth/webauthn-lib` (davantage avec eux) sur une base SQLite en mémoire : formats, signatures, limitation des
tentatives, unicité et annulation dans la file, garde-fou d'envoi en session SSH,
échappement et habillage du gabarit (boutons, encadrés, images intégrées), avis de non-remise (analyse, gravité,
rapprochement, boîte simulée), bornage du journal, porte de démonstration, paramètres,
migrations additives, connexion par lien magique, export CSV, liens révocables, iCal,
surveillance du cron, messages flash, validation de formulaire, image téléversée, TOTP, authentification,
clés d'accès, texte enrichi, QR code.
Aucun courriel envoyé ; seules quelques images d'essai sont écrites dans le répertoire temporaire, puis effacées.

## Provenance

Extrait d'un site d'orientation scolaire, où chaque brique tourne en production et est
couverte par des tests. Voir l'historique de ce dépôt pour les corrections apportées depuis.
