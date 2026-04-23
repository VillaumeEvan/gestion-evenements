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

Application : https://192.168.75.41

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
- **Nginx** écoute sur le port `80` et `443` 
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

# Mise en place HTTPS sur la VM

## Objectif

Cette documentation décrit la configuration HTTPS mise en place sur la VM de démonstration pour l’application MIF10.

## Fichiers utilisés

### Certificat et clé fournis sur la VM
Les fichiers fournis dans le cadre du projet sont présents sur la VM dans :

- `/usr/local/share/ca-certificates/mif10-G04.key`
- `/usr/local/share/ca-certificates/mif10-G04-m1if-ca-chain.cert`

Le certificat racine à importer côté navigateur est :

- `/usr/local/share/config-tp3/2.2.-securisation/root-ca.cer`

## Installation du certificat sur la VM

```bash
sudo cp /usr/local/share/ca-certificates/mif10-G04.key /etc/ssl/private/server.key
sudo cp /usr/local/share/ca-certificates/mif10-G04-m1if-ca-chain.cert /etc/ssl/certs/server.cert
sudo chmod 400 /etc/ssl/private/server.key
```

## Configuration nginx

Deux fichiers de configuration ont été utilisés :

- une configuration HTTPS pour servir l’application sur le port `443`
- une configuration HTTP de redirection vers HTTPS sur le port `80`

### Reverse proxy applicatif
La configuration HTTPS redirige :
- `/` vers le frontend sur `127.0.0.1:3000`
- `/api/` vers le backend sur `127.0.0.1:8081`

### Redirection HTTP → HTTPS
Toutes les requêtes HTTP sont redirigées automatiquement vers HTTPS avec un code `308`.

Le frontend est servi par **Nginx** en reverse proxy vers **Next.js**, et l’API est exposée sous **`/api`** en reverse proxy vers le backend **Express**.