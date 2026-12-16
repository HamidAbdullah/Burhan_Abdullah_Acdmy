(
set -eu
psql -v ON_ERROR_STOP=1 -U postgres -d burhan_foundation <<'SQL'
\getenv password APP_PASSWORD
CREATE ROLE burhan_dev LOGIN PASSWORD :'password';
REVOKE ALL ON DATABASE burhan_foundation FROM PUBLIC;
GRANT CONNECT ON DATABASE burhan_foundation TO burhan_dev;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO burhan_dev;
SQL
)
