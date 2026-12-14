-- Rôles QuickPlat (PostgreSQL)
--
-- qp_owner      LOGIN   propriétaire de la base et du schéma, utilisé UNIQUEMENT par les migrations Prisma
-- qp_read       groupe  lecture (SELECT)
-- qp_write      groupe  écriture (INSERT, UPDATE, DELETE) sur les tables autorisées
-- qp_executor   groupe  exécution des fonctions stockées métier
-- qp_api        LOGIN   compte de l'API au quotidien = qp_read + qp_write + qp_executor
-- qp_reporting  LOGIN   compte d'un outil de reporting = qp_read uniquement
--
-- Les droits sur les tables sont accordés dans une migration Prisma (après création des tables).

-- CREATEDB : nécessaire à `prisma migrate dev` (base fantôme). À retirer sur le serveur de production.
CREATE ROLE qp_owner LOGIN CREATEDB PASSWORD :'owner_pwd';
CREATE ROLE qp_read NOLOGIN;
CREATE ROLE qp_write NOLOGIN;
CREATE ROLE qp_executor NOLOGIN;
CREATE ROLE qp_api LOGIN PASSWORD :'api_pwd' IN ROLE qp_read, qp_write, qp_executor;
CREATE ROLE qp_reporting LOGIN PASSWORD :'reporting_pwd' IN ROLE qp_read;

CREATE DATABASE quickplat OWNER qp_owner;

\connect quickplat

-- Personne ne crée d'objets dans public, sauf le propriétaire
REVOKE ALL ON SCHEMA public FROM PUBLIC;
ALTER SCHEMA public OWNER TO qp_owner;
GRANT USAGE ON SCHEMA public TO qp_read, qp_write, qp_executor;

REVOKE ALL ON DATABASE quickplat FROM PUBLIC;
GRANT CONNECT ON DATABASE quickplat TO qp_owner, qp_api, qp_reporting;
