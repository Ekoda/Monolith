#!/bin/bash
set -e

start_local_db() {
    npm run db:up
    echo "Waiting for Postgres..."
    until docker compose exec -T db pg_isready -U monolith > /dev/null 2>&1; do sleep 1; done
    npm run migrate:dev
    echo "Local Postgres is up and migrated."
}

LOCAL_DATABASE_URL=postgresql://monolith:monolith@localhost:5432/monolith

npm install

if [[ -f .env.local ]]; then
    read -p ".env.local already exists. Overwrite it? (y/n) " overwrite_prompt
    if [[ $overwrite_prompt != "y" ]]; then
        echo "Keeping existing .env.local."
        # Only migrate the Docker database: DATABASE_URL may point at a shared or hosted one
        if grep -qE "^DATABASE_URL=[\"']?$LOCAL_DATABASE_URL[\"']?[[:space:]]*$" .env.local; then
            start_local_db
        else
            echo "DATABASE_URL is not the local Docker database, so no migrations were run."
            echo "To apply them yourself, run: npm run migrate:dev"
        fi
        exit 0
    fi
fi

echo "Start a local Postgres in Docker for development?"
read -p "(y/n) " db_prompt

echo "# db" > .env.local

if [[ $db_prompt == "y" ]]; then
    echo "DATABASE_URL=$LOCAL_DATABASE_URL" >> .env.local
    start_local_db
else
    echo "DATABASE_URL=postgresql://user:password@host:5432/db" >> .env.local
    echo -e "\nSkipped local db. Set DATABASE_URL in .env.local, then run: npm run migrate:dev\n"
fi

echo -e "\n# auth\nNEXTAUTH_URL=http://localhost:3000" >> .env.local

NEXTAUTH_SECRET=$(openssl rand -base64 32)
echo "NEXTAUTH_SECRET=$NEXTAUTH_SECRET" >> .env.local

echo "Enter your Google Client ID and Secret, or leave blank to skip:"
read -p "Google Client ID: " google_client_id
read -p "Google Client Secret: " google_client_secret

if [[ -n $google_client_id && -n $google_client_secret ]]; then
    echo -e "GOOGLE_ID=$google_client_id\nGOOGLE_SECRET=$google_client_secret" >> .env.local
    echo "Google OAuth credentials updated in .env.local"
else
    echo -e "GOOGLE_ID=google-id-here\nGOOGLE_SECRET=google-secret-here" >> .env.local
    echo -e "\nSkipped. Update GOOGLE_ID and GOOGLE_SECRET in .env.local later."
fi
