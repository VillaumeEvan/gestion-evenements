# Projet MIF10 - G04 - Projet transversal

## Membres

- BENHAMAID MOHAMED AMINE — p2512882
- BOUALLOUCHE LINA — p2513575
- GRIGORIAN EMA — p2206330
- MELZI RAYANE — p2512608
- REDJAH NACER — p2512719
- VILLAUME EVAN — p2503961

## Lien du chat

https://chat.info.univ-lyon1.fr/mif10-2025/channels/g04

## Lien vers la VM

Application : http://192.168.75.41

## Présentation

Ce projet est une application web d’organisation et de gestion d’événements.

Le dépôt contient :
- un **frontend**
- un **backend**   
- des fichiers de **configuration CI/CD** et de **qualité de code**

L’application repose sur une architecture séparée entre :
- un **frontend**
- un **backend**
- une **base de données PostgreSQL**

## Dépendances

### Pour le développement et le build
- **Node.js 20**
- **npm**

### Pour le déploiement sur la VM
- **Node.js**
- **PostgreSQL**
- **Nginx**
- **systemd**

## Structure du projet

```text
frontend/                # interface utilisateur
backend/                 # API et logique serveur
.gitlab-ci.yml           # pipeline GitLab CI/CD
sonar-project.properties # configuration SonarQube
docker-compose.yml       # configuration Docker
```

## Installation des dépendances

### Backend

```bash
cd backend
npm ci
```

### Frontend

```bash
cd frontend
npm ci
```

## Procédure de build

### Vérification du backend

```bash
cd backend
node -c src/index.js
```

### Build du frontend

```bash
cd frontend
npm run lint
npm run build
```

## Déploiement

Le déploiement est automatisé via **GitLab CI/CD**.

Le pipeline effectue les étapes suivantes :
- vérification du backend
- lint et build du frontend
- analyse qualité avec **SonarQube**
- déploiement sur la VM

Sur la VM :
- le frontend **Next.js** est lancé via `mif10-frontend`
- le backend **Express** est lancé via `mif10-backend`
- **Nginx** écoute sur le port `80`
- le frontend écoute sur le port `3000`
- le backend écoute sur le port `8081`

## Remarques

- Le frontend communique avec le backend via l’API.
- Le backend échange avec la base de données PostgreSQL.
- Nginx sert de reverse proxy entre l’application et l’API.
- Les services applicatifs sont redémarrés automatiquement sur la VM lors du déploiement.
- L’API est exposée sous le préfixe `/api`.
- En local, nous utilisions Docker avec le fichier `docker-compose.yml`.
- Nous avions initialement prévu d’utiliser la même approche sur la VM.
- Cependant, cela n’a pas été possible en raison des limitations réseau de la VM, notamment pour récupérer les images Docker.
- Nous avons donc retenu un déploiement natif sur la VM, sans Docker côté serveur.