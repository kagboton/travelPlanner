---
name: demo-video
description: Produire une vidéo de présentation de 25 secondes de VamosPlata à partir du code et de l’interface réelle, avec scénario en français, voix off edge-tts, captures headless et export MP4 via ffmpeg. Utiliser pour créer ou actualiser la démo vidéo de l’application.
---

# Vidéo de présentation de VamosPlata

Produis un MP4 de 25 secondes en français. Utilise par défaut le format vertical 1080 × 1920 à 30 images par seconde pour présenter l’application mobile. Respecte un autre format si l’utilisateur en demande un.

## Préparer le scénario

1. Lis le README et analyse les routes, les composants et les actions serveur pour identifier les écrans et comportements réellement disponibles. Pour VamosPlata, vérifie notamment l’accueil Voyage, les sondages, les activités et le programme. Choisis trois ou quatre écrans qui racontent un parcours cohérent.
2. Écris une voix off naturelle en français, autour de 45 à 55 mots au premier jet. Prépare un découpage indiquant le début, la fin, l’écran et le passage narré de chaque plan. Par exemple, réserve 0–4 s à l’accueil, 4–10 s aux sondages, 10–17 s aux activités et 17–25 s au programme.
3. Vérifie le navigateur headless, `edge-tts`, `ffmpeg` et `ffprobe` avant la production. Utilise un dossier de travail dédié pour les captures et les fichiers audio intermédiaires. Dépose le MP4 et le scénario final dans `artifacts/demo-video/` par défaut, ou à la destination indiquée par l’utilisateur.

## Générer la voix off

Liste les voix avec `edge-tts --list-voices`. Utilise `fr-CA-SylvieNeural` si elle est disponible, sinon `fr-FR-VivienneMultilingualNeural`. Si aucune des deux n’est disponible, demande le choix d’une autre voix.

Depuis le dossier de travail, enregistre la narration dans `voix-off.txt`, puis exécute les commandes suivantes avec la voix choisie.

```sh
edge-tts --voice fr-CA-SylvieNeural --file voix-off.txt --write-media voix-off.mp3 --write-subtitles voix-off.srt
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1 voix-off.mp3
```

Le texte envoyé au service de synthèse doit se limiter à la narration de démonstration. Après écoute et mesure, raccourcis le texte si nécessaire pour finir avant 25 secondes avec une courte marge. Aligne les coupes sur la voix ou les sous-titres générés.

## Capturer les écrans

- Lance l’application locale et ouvre-la avec Playwright ou Chromium headless. Pour les écrans privés, utilise une base isolée et des profils fictifs. Charge les migrations nécessaires dans cette base et prépare les états montrés dans le scénario.
- Utilise le même viewport mobile pour tous les plans. Attends que les contenus et polices soient chargés, puis capture des PNG. Vérifie que les détails, dates ou panneaux choisis sont visibles et que les éléments interactifs sont dans l’état annoncé.
- Masque les outils de développement et les bannières qui ne font pas partie de la démo. Vérifie chaque capture pour éviter tout courriel réel, jeton, lien d’invitation, valeur d’environnement ou donnée privée.

## Assembler et contrôler le MP4

Pour des plans fixes, crée `plans.ffconcat` dans le dossier de travail. Indique la durée de chaque image en secondes, pour un total de 25 secondes, et répète la dernière entrée `file` après sa durée pour maintenir le dernier plan. Utilise des noms de fichiers relatifs sans espaces, par exemple `plan-01.png`.

```text
ffconcat version 1.0
file plan-01.png
duration 4
file plan-02.png
duration 6
file plan-03.png
duration 7
file plan-04.png
duration 8
file plan-04.png
```

```sh
ffmpeg -f concat -safe 1 -i plans.ffconcat -i voix-off.mp3 \
  -map 0:v:0 -map 1:a:0 \
  -vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0xfaf7ee,setsar=1,fps=30" \
  -af "apad=whole_dur=25" -t 25 \
  -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart vamosplata-demo.mp4
ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate -of json vamosplata-demo.mp4
```

Vérifie la durée à une image près, les pistes H.264 et AAC, la lisibilité sur mobile et la synchronisation de la narration. Relis le début, les transitions et la fin pour confirmer que la dernière phrase reste entière. Remets les liens vers le MP4 et le scénario vérifiés.
