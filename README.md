# Be Chill — Landing Page

![Be Chill preview](https://github.com/user-attachments/assets/dc11ed40-5faf-4ddf-9011-1f17fc8fc047)

**Live site:** https://thierrybwuzure.github.io/bechill_landing_page/

Landing page for **Be Chill Massages**, a massage and well-being salon located in Uccle, Brussels, Belgium.

Built during a **hackathon at EFP (École de Formation des Professions)** by a cross-disciplinary team of 7 designers and 3 developers working together.

---

## Team

- 7 Designers — branding, visual identity, UI/UX, assets
- 3 Developers — HTML, CSS, JavaScript

---

## Stack

| Technology | Usage |
|---|---|
| HTML5 | Semantic structure, accessibility |
| CSS3 | Layout, animations, responsive design |
| Vanilla JavaScript | Carousel, burger menu |
| Self-hosted WOFF2 fonts | Playfair Display, DM Sans, Jost (`asset/fonts/`) |
| Git / GitHub Pages | Version control & deployment |

No frameworks, no libraries — pure HTML/CSS/JS.

---

## Approach

**Mobile-first** — all base styles are written for mobile, with `@media (min-width: 768px)` overrides for tablet and desktop.

---

## Features

- Full-screen photo hero section
- Responsive navigation with burger menu
- Services section (Massage, Head Spa, Drainage, Soin visage)
- Immersion experience section (step-by-step ritual)
- Formation / savoir-faire section
- FAQ section
- Opening hours and directions (Google Maps link)
- Customer reviews carousel
- Contact form
- Footer with social media links (TikTok, Instagram, Facebook)
- Smooth scroll navigation
- Accessibility: `aria-label`, `aria-hidden`, `aria-expanded` on interactive elements

---

## Fonts

- **Playfair Display** — headings, editorial feel
- **DM Sans** — body text, UI elements
- **Jost** — navigation and accents

---

## Project Structure

```
├── index.html
├── styles.css
├── script.js
└── asset/
    ├── images (PNG, JPG, WebP)
    ├── videos (MP4)
    └── icons (SVG, PNG)
```

---

## Local Setup

No build step required. Open `index.html` directly in a browser or use a local server:

```bash
npx serve .
# or
python3 -m http.server
```

---

## Pour l'équipe

### Cloné avant le 8 décembre 2026 ?

L'historique du dépôt a été réécrit ce jour-là. **Toute personne ayant cloné le dépôt avant doit refaire un clone neuf.** Ne faites pas de `pull` et ne poussez rien depuis l'ancienne copie : cela réintroduirait l'ancien historique. Recopiez à la main le travail pas encore poussé.

```bash
git clone https://github.com/thierrybwuzure/bechill_landing_page.git
cd bechill_landing_page
git switch v2-redesign
```

### Installation locale

**DDEV (recommandé : le formulaire de contact a besoin de PHP).** Le dossier `.ddev/` n'est pas versionné, il faut le créer une fois :

```bash
ddev config --project-name=bechill --project-type=php --php-version=8.4 --webserver-type=apache-fpm --omit-containers=db
cp config.example.php config.php   # puis remplir les deux adresses
ddev start
```

Le site répond sur https://bechill.ddev.site. En local, les e-mails ne partent pas : DDEV les intercepte (`ddev mailpit`). `config.php` ne doit jamais être versionné.

**Live Server (ou `python3 -m http.server`).** Suffit pour le HTML, le CSS et le JavaScript. Le formulaire n'envoie rien, faute de PHP.

### Workflow

- Une branche par tâche, créée depuis `v2-redesign`.
- Pull request vers **`v2-redesign`**, jamais vers `main`. GitHub propose `main` par défaut : changez la branche de base.
- `main` est la version du hackathon, publiée telle quelle sur GitHub Pages.
- Un sujet par commit, message en anglais.

### Structure du CSS

`styles.css` suit l'ordre de la page, avec une bannière `/* ===== Nom ===== */` par partie :

1. Tokens et éléments de base
2. Mise en page partagée (surchargée par les sections qui suivent)
3. Header et navigation
4. Hero, Philosophie, Nos soins, Immersion, Savoir-faire, Son parcours, Formation (programme), Certification, FAQ, Nous trouver, Avis clients, Contact, Footer
5. Composants partagés : titres de section, boutons, focus
6. Animations

Modifiez une règle là où elle se trouve, dans sa section. N'ajoutez pas de bloc de surcharge à la fin du fichier.

### Attention : les boutons

Les boutons reposent sur des **sélecteurs renforcés** (`html body …`, classe répétée comme `.contact-btn.contact-btn`, `:not(.x)`) et sur des **`!important`**. Ils sont fragiles : modifier ou « simplifier » l'une de ces règles peut changer l'apparence d'un autre bouton ou d'un autre état. **N'y touchez pas sans comparaison visuelle** avant / après : tous les boutons, au repos, au survol et au focus clavier, sur téléphone, tablette et ordinateur.

### Conventions

- **Mobile-first** : les styles de base visent le téléphone, puis `@media (min-width: 768px)` et `@media (min-width: 1000px)` (navigation complète). Quelques blocs `max-width` restent pour les petits écrans.
- **Tokens** : utilisez les variables de `:root` quand la valeur existe déjà.
- **Pas de changement visuel sans validation du design.**
- Le contenu du site est en français. Gardez les attributs d'accessibilité (`aria-*`, labels, `alt`).
- Pas de commentaires datés ni d'historique dans le code : c'est le rôle de Git.
- Fins de ligne : `index.html` et `script.js` en CRLF, `styles.css` en LF.
- La photo du hero est aussi préchargée dans `index.html` : changez les deux ensemble.
- Les polices sont dans `asset/fonts/` : une nouvelle graisse ou un nouvel italique demande un fichier et un `@font-face` correspondants.
- `.htaccess` impose une politique de sécurité (CSP). Un nouveau service externe (statistiques, widget, police) et tout script ou style écrit dans la page sont bloqués tant qu'elle n'est pas adaptée. Pas de directive `Options` : l'hébergement mutualisé la refuse.
