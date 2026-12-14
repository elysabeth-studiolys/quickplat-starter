#!/bin/sh
# Exécuté une seule fois, au premier démarrage du conteneur (volume vide).
# Crée la base, son propriétaire et les rôles applicatifs selon le principe du moindre privilège.
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
  -v owner_pwd="$QP_OWNER_PASSWORD" \
  -v api_pwd="$QP_API_PASSWORD" \
  -v reporting_pwd="$QP_REPORTING_PASSWORD" \
  -f /docker-entrypoint-initdb.d/sql/roles.sql
