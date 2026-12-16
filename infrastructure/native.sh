#!/bin/bash
set -euo pipefail
umask 077
set -C
test ! -e .env
password=$(openssl rand -hex 32)
psql -X -w -h /tmp -d postgres -v ON_ERROR_STOP=1 <<SQL
CREATE ROLE burhan_dev LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD '$password';
CREATE DATABASE burhan_foundation;
REVOKE ALL ON DATABASE burhan_foundation FROM PUBLIC;
GRANT CONNECT ON DATABASE burhan_foundation TO burhan_dev;
\connect burhan_foundation
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO burhan_dev;
SQL
printf 'DATABASE_URL=postgresql://burhan_dev:%s@127.0.0.1:5432/burhan_foundation\n' "$password" > .env
