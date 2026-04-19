# Deploy MVP a Azure — ZD Legal Services

Guía paso-a-paso para preparar la infraestructura Azure **antes** de hacer los cambios de código. Cuando termines esta guía, avísame y hago los cambios en el repo (`schema.prisma`, `upload/route.ts`, health endpoint, seed prod-safe, GitHub Actions workflow).

## Arquitectura objetivo

```
Internet → Azure App Service (Next.js 16 / Node 20)
              ├── Azure Database for PostgreSQL Flexible Server (privado o con firewall)
              ├── Azure Blob Storage (archivos: cédulas, documentos, selfies)
              ├── Application Insights (logs, traces, métricas, alertas)
              ├── Upstash Redis (rate limit — free tier)
              └── Resend (email transaccional)

GitHub Actions → deploy a App Service (vía OIDC, sin secretos)
              └── cron diario → curl /api/subscriptions/charge
```

---

## Pre-requisitos

- [ ] Cuenta Azure con subscription activa y permisos de Owner/Contributor
- [ ] Azure CLI instalado: `brew install azure-cli` (macOS) o https://learn.microsoft.com/cli/azure/install-azure-cli
- [ ] Git y GitHub CLI (`brew install gh`) o acceso al repo en GitHub
- [ ] Cuenta Upstash (https://upstash.com) — sign in con GitHub
- [ ] Cuenta Resend (https://resend.com) + dominio que puedas configurar DNS
- [ ] Dominio registrado (opcional — puedes usar `*.azurewebsites.net` para el piloto)

## Convenciones de nombres

Reemplaza `{env}` por `qa`, `staging`, o `prod`. Para MVP empezamos con `prod` directamente (un solo ambiente).

| Recurso | Nombre sugerido |
|---|---|
| Resource Group | `rg-zd-legal-{env}` |
| PostgreSQL server | `psql-zd-legal-{env}` |
| Storage Account | `stzdlegal{env}` *(sin guiones, 3-24 lowercase)* |
| Blob Container | `uploads` |
| App Service Plan | `asp-zd-legal-{env}` |
| Web App | `zd-legal-{env}` |
| Application Insights | `appi-zd-legal-{env}` |
| Key Vault (opcional) | `kv-zd-legal-{env}` |

> **Nota**: Storage Account, Web App y Key Vault requieren nombre **globalmente único**. Si `zd-legal-prod` ya está tomado, agrega un sufijo (`zd-legal-prod-1234`).

## Variables que usaremos

Pega esto al inicio de tu terminal antes de empezar. Ajusta región si Panamá tiene una más cercana (hoy no, East US o Brazil South son las más cercanas; East US es más barato y tiene todos los servicios).

```bash
export SUB="TU_SUBSCRIPTION_ID"           # az account show --query id -o tsv
export LOC="eastus"
export ENV="prod"
export RG="rg-zd-legal-$ENV"
export PSQL="psql-zd-legal-$ENV"
export ST="stzdlegal$ENV"
export APP="zd-legal-$ENV"
export PLAN="asp-zd-legal-$ENV"
export AI="appi-zd-legal-$ENV"
export DB_ADMIN="zdadmin"
export DB_PASS="$(openssl rand -base64 24 | tr -d '/+=')"   # guárdalo: echo $DB_PASS
export DB_NAME="zdlegal"
```

---

## Paso 0 — Login y suscripción

```bash
az login
az account set --subscription "$SUB"
az account show --query "{name:name, id:id}" -o table
```

---

## Paso 1 — Resource Group

```bash
az group create --name $RG --location $LOC
```

---

## Paso 2 — PostgreSQL Flexible Server

```bash
# Obtén tu IP pública para whitelist
MY_IP=$(curl -s ifconfig.me)

# Crea el server (tarda ~5 min)
az postgres flexible-server create \
  --resource-group $RG \
  --name $PSQL \
  --location $LOC \
  --admin-user $DB_ADMIN \
  --admin-password "$DB_PASS" \
  --sku-name Standard_B1ms \
  --tier Burstable \
  --storage-size 32 \
  --version 16 \
  --public-access $MY_IP \
  --yes

# Crea la DB dentro del server
az postgres flexible-server db create \
  --resource-group $RG \
  --server-name $PSQL \
  --database-name $DB_NAME

# Permitir que servicios Azure accedan (necesario para App Service)
az postgres flexible-server firewall-rule create \
  --resource-group $RG \
  --name $PSQL \
  --rule-name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0
```

**Captura esto para después:**

```bash
export DATABASE_URL="postgresql://$DB_ADMIN:$DB_PASS@$PSQL.postgres.database.azure.com:5432/$DB_NAME?sslmode=require"
echo "DATABASE_URL = $DATABASE_URL"
echo "Password = $DB_PASS"
```

> **Guarda el password en un lugar seguro** (1Password, Azure Key Vault). Si lo pierdes tienes que resetearlo.

---

## Paso 3 — Storage Account + Blob Container

```bash
# Storage Account (SKU Standard_LRS = locally redundant, el más barato)
az storage account create \
  --name $ST \
  --resource-group $RG \
  --location $LOC \
  --sku Standard_LRS \
  --kind StorageV2 \
  --allow-blob-public-access false

# Obtén la connection string
export STORAGE_CONN=$(az storage account show-connection-string \
  --name $ST --resource-group $RG --query connectionString -o tsv)

# Crea el container privado
az storage container create \
  --name uploads \
  --connection-string "$STORAGE_CONN" \
  --public-access off

# Captura para después
echo "AZURE_STORAGE_CONNECTION_STRING = $STORAGE_CONN"
echo "AZURE_STORAGE_CONTAINER = uploads"
echo "AZURE_STORAGE_ACCOUNT = $ST"
```

**Para URLs firmadas con expiración**, el código usará el SDK con la connection string. El container es privado — el frontend solo accede vía SAS URL generado por el backend.

---

## Paso 4 — Application Insights

```bash
# Crear workspace de Log Analytics (requerido por App Insights moderno)
az monitor log-analytics workspace create \
  --resource-group $RG \
  --workspace-name law-zd-legal-$ENV \
  --location $LOC

# Crear Application Insights
export LAW_ID=$(az monitor log-analytics workspace show \
  --resource-group $RG \
  --workspace-name law-zd-legal-$ENV \
  --query id -o tsv)

az monitor app-insights component create \
  --app $AI \
  --location $LOC \
  --resource-group $RG \
  --workspace $LAW_ID \
  --kind web

# Connection string para la app
export APPI_CONN=$(az monitor app-insights component show \
  --app $AI --resource-group $RG \
  --query connectionString -o tsv)

echo "APPLICATIONINSIGHTS_CONNECTION_STRING = $APPI_CONN"
```

---

## Paso 5 — App Service Plan + Web App

```bash
# Plan Linux B1 (1 vCPU, 1.75GB RAM — suficiente para MVP)
az appservice plan create \
  --name $PLAN \
  --resource-group $RG \
  --location $LOC \
  --is-linux \
  --sku B1

# Web App con Node 20 LTS
az webapp create \
  --resource-group $RG \
  --plan $PLAN \
  --name $APP \
  --runtime "NODE:20-lts"

# Habilitar HTTPS-only (rechaza HTTP plano)
az webapp update \
  --resource-group $RG \
  --name $APP \
  --https-only true

# TLS 1.2 mínimo
az webapp config set \
  --resource-group $RG \
  --name $APP \
  --min-tls-version "1.2"

# Comando de arranque
az webapp config set \
  --resource-group $RG \
  --name $APP \
  --startup-file "npm run start"

# Health check apunta al endpoint que yo agrego al código
az webapp config set \
  --resource-group $RG \
  --name $APP \
  --generic-configurations '{"healthCheckPath": "/api/health"}'

# Habilitar Managed Identity (para acceder a Key Vault sin creds)
az webapp identity assign \
  --resource-group $RG \
  --name $APP
```

**Captura la URL:**

```bash
echo "App URL = https://$APP.azurewebsites.net"
# Y los IPs de salida (los necesitas si cierras Postgres a IPs específicas)
az webapp show --resource-group $RG --name $APP --query outboundIpAddresses -o tsv
```

---

## Paso 6 — Upstash Redis (free tier)

1. Ve a https://console.upstash.com → **Create Database**
2. Name: `zd-legal-prod`
3. Primary Region: `us-east-1` (el más cercano a East US de Azure)
4. Type: `Regional` (free tier), TLS enabled
5. Create
6. En la página de la DB, copia **`UPSTASH_REDIS_REST_URL`** y **`UPSTASH_REDIS_REST_TOKEN`**

El rate-limit nuevo usará `@upstash/ratelimit` + `@upstash/redis`. Cero infra en Azure.

---

## Paso 7 — Resend (verificar dominio)

1. Ve a https://resend.com/domains → **Add Domain**
2. Mete tu dominio (ej. `zdpanama.com`)
3. Resend te da 3-4 registros DNS (MX, TXT, DKIM, DMARC)
4. Agrégalos en tu proveedor DNS (Cloudflare, Azure DNS, Namecheap, etc.)
5. Espera verificación (5-30 min)
6. En Resend → **API Keys** → genera una con permiso "Sending" → copia el valor
7. Define email remitente: `no-reply@zdpanama.com` (o el que quieras)

Captura:

```
RESEND_API_KEY = re_...
RESEND_FROM = no-reply@zdpanama.com
```

---

## Paso 8 — Rotar secretos comprometidos (MetaMap)

Los secretos de MetaMap que estaban en el `.env` quedaron expuestos durante nuestra sesión. Aunque limpiamos el historial git, hay que rotarlos:

1. **MetaMap Dashboard** → Settings → API Keys → **Regenerate `Client Secret`**
2. **MetaMap Dashboard** → Webhooks → **Regenerate Webhook Secret**
3. Captura los nuevos valores:

```
METAMAP_CLIENT_ID = ...      (no cambió)
METAMAP_CLIENT_SECRET = ...  (nuevo)
METAMAP_WEBHOOK_SECRET = ... (nuevo)
METAMAP_FLOW_ID = ...        (no cambió)
METAMAP_BUSINESS_FLOW_ID = ... (si lo configuraste)
```

Genera `NEXTAUTH_SECRET` fresco:

```bash
openssl rand -base64 32
# Ejemplo de output: "xK9mP2nQ7rT4wY8vB3cE6hJ1lN5oS2uX9yZ+AkHp="
```

---

## Paso 9 — GitHub OIDC para deploy sin secretos

Esto permite que GitHub Actions se autentique con Azure **sin guardar credenciales en GitHub**. Es lo moderno y seguro.

```bash
# 1. Crear App Registration en Entra ID
APP_REG_NAME="github-oidc-zd-legal-$ENV"
SP_JSON=$(az ad app create --display-name $APP_REG_NAME --query '{appId:appId, id:id}' -o json)
APP_ID=$(echo $SP_JSON | jq -r .appId)
OBJ_ID=$(echo $SP_JSON | jq -r .id)

# 2. Crear Service Principal asociado
az ad sp create --id $APP_ID

# 3. Darle permiso Contributor sobre el Resource Group
SUB_ID=$(az account show --query id -o tsv)
az role assignment create \
  --role Contributor \
  --assignee $APP_ID \
  --scope /subscriptions/$SUB_ID/resourceGroups/$RG

# 4. Crear federated credential (apunta a tu repo GitHub)
# Reemplaza OWNER/REPO con tu org/repo real
cat > /tmp/fic.json <<EOF
{
  "name": "github-main",
  "issuer": "https://token.actions.githubusercontent.com",
  "subject": "repo:OWNER/REPO:ref:refs/heads/master",
  "description": "Deploy from master branch",
  "audiences": ["api://AzureADTokenExchange"]
}
EOF

az ad app federated-credential create --id $OBJ_ID --parameters /tmp/fic.json

echo "AZURE_CLIENT_ID = $APP_ID"
echo "AZURE_TENANT_ID = $(az account show --query tenantId -o tsv)"
echo "AZURE_SUBSCRIPTION_ID = $SUB_ID"
```

Guarda estos 3 valores — los pones como **GitHub Secrets** (Settings → Secrets and variables → Actions) con los nombres:

- `AZURE_CLIENT_ID`
- `AZURE_TENANT_ID`
- `AZURE_SUBSCRIPTION_ID`

---

## Paso 10 — Cargar Application Settings en el Web App

Aquí viven todas las env vars de producción. Se configuran por CLI (o por portal). Reemplaza los valores con los que capturaste arriba.

```bash
az webapp config appsettings set \
  --resource-group $RG \
  --name $APP \
  --settings \
    NODE_ENV="production" \
    NEXTAUTH_URL="https://$APP.azurewebsites.net" \
    NEXTAUTH_SECRET="PEGA_EL_OUTPUT_DE_OPENSSL_RAND" \
    DATABASE_URL="$DATABASE_URL" \
    AZURE_STORAGE_CONNECTION_STRING="$STORAGE_CONN" \
    AZURE_STORAGE_CONTAINER="uploads" \
    AZURE_STORAGE_ACCOUNT="$ST" \
    APPLICATIONINSIGHTS_CONNECTION_STRING="$APPI_CONN" \
    UPSTASH_REDIS_REST_URL="PEGA_DE_UPSTASH" \
    UPSTASH_REDIS_REST_TOKEN="PEGA_DE_UPSTASH" \
    METAMAP_CLIENT_ID="TU_CLIENT_ID" \
    METAMAP_CLIENT_SECRET="NUEVO_ROTADO" \
    METAMAP_WEBHOOK_SECRET="NUEVO_ROTADO" \
    METAMAP_FLOW_ID="TU_FLOW_ID" \
    METAMAP_BUSINESS_FLOW_ID="" \
    RESEND_API_KEY="TU_RESEND_KEY" \
    RESEND_FROM="no-reply@zdpanama.com" \
    CRON_SECRET="$(openssl rand -base64 32)" \
    SCM_DO_BUILD_DURING_DEPLOYMENT="true" \
    WEBSITE_RUN_FROM_PACKAGE="0"

# Guarda CRON_SECRET también — lo vas a necesitar en GitHub Actions
az webapp config appsettings list \
  --resource-group $RG --name $APP \
  --query "[?name=='CRON_SECRET'].value" -o tsv
```

> **Si más adelante quieres usar Key Vault**: cambia el valor de un setting a `@Microsoft.KeyVault(SecretUri=https://kv-zd-legal-prod.vault.azure.net/secrets/nombre/)` y el App Service (con Managed Identity) lo resuelve automáticamente.

---

## Paso 11 — Guardar el CRON_SECRET en GitHub

Además de los 3 secrets de OIDC, agrega en GitHub (Settings → Secrets → Actions):

- `CRON_SECRET` = el valor que acabas de poner en App Service

Ese secret lo usará el workflow programado para hacer `curl` al endpoint de cobros recurrentes.

---

## Paso 12 — (Opcional) Dominio personalizado + SSL

Si ya tienes dominio:

```bash
# Añadir dominio custom
az webapp config hostname add \
  --resource-group $RG \
  --webapp-name $APP \
  --hostname app.zdpanama.com

# Certificado gratis gestionado por App Service
az webapp config ssl create \
  --resource-group $RG \
  --name $APP \
  --hostname app.zdpanama.com

# Asociar
az webapp config ssl bind \
  --resource-group $RG \
  --name $APP \
  --certificate-thumbprint TU_THUMBPRINT \
  --ssl-type SNI
```

Si aún no tienes dominio, usa `https://$APP.azurewebsites.net` para el piloto — ya viene con SSL.

---

## Checklist final antes de avisarme

Cuando hayas completado esto, yo hago los cambios de código. Confirma que tienes:

- [ ] `$APP.azurewebsites.net` responde (aunque sea con la página default de Azure)
- [ ] DATABASE_URL a Postgres funciona (`psql $DATABASE_URL -c "SELECT version()"`)
- [ ] Storage Account creado con container `uploads` privado
- [ ] Application Insights creado y su connection string disponible
- [ ] Upstash Redis DB creada, URL y TOKEN capturados
- [ ] Resend: dominio verificado, API key generada
- [ ] MetaMap secrets rotados
- [ ] NEXTAUTH_SECRET generado fresco
- [ ] CRON_SECRET generado
- [ ] GitHub OIDC configurado (3 secrets en GitHub: CLIENT_ID, TENANT_ID, SUBSCRIPTION_ID)
- [ ] CRON_SECRET guardado en GitHub Secrets
- [ ] Application Settings del Web App cargadas

---

## Cambios de código que haré yo después

Cuando me avises que esto está listo:

1. **`prisma/schema.prisma`**: `provider = "postgresql"` + `binaryTargets = ["native", "debian-openssl-3.0.x"]` (para App Service Linux)
2. **Primera migración Prisma**: `prisma migrate dev --name init` (tú la corres localmente contra el Postgres de Azure)
3. **`src/app/api/upload/route.ts`**: reemplazar `writeFile` local por upload a Azure Blob con SAS URL firmada
4. **`src/lib/storage.ts`**: nuevo, encapsula el SDK `@azure/storage-blob`
5. **`src/lib/rate-limit.ts`**: reemplazar in-memory por `@upstash/ratelimit`
6. **`src/app/api/health/route.ts`**: nuevo, `SELECT 1` contra DB
7. **`prisma/seed.ts`**: guard de `NODE_ENV === 'production'` + `mustChangePassword: true`
8. **`package.json`**: eliminar scripts `cp .env.X .env`, dejar `dev`/`build`/`start` simples
9. **`instrumentation.ts` (Next.js 16)**: inicializar Application Insights server-side
10. **`.github/workflows/deploy.yml`**: CI/CD con OIDC → App Service
11. **`.github/workflows/cron-billing.yml`**: cron diario a `/api/subscriptions/charge` con `CRON_SECRET`
12. **`.github/workflows/cron-monitoring.yml`**: cron diario a `/api/monitoring/run`

Paquetes a instalar:
```bash
npm i @azure/storage-blob @upstash/ratelimit @upstash/redis applicationinsights
```

---

## Orden de lanzamiento (el día D)

1. Deploy inicial vía GitHub Actions → app sube al App Service
2. Desde tu máquina local: `npx prisma migrate deploy` contra el Postgres de Azure (crea el schema)
3. Crear el primer superadmin manualmente:
   ```bash
   npx prisma studio
   # O con un script standalone que pida contraseña por stdin
   ```
4. Verificar `/api/health` → 200
5. Verificar Application Insights recibe logs
6. Smoke test E2E: registro → pago → DDC → MetaMap → completar → PDF
7. Probar webhook PagueloFacil (pago sandbox) llega y marca el pago como completado
8. Probar webhook MetaMap (hacer una verificación real) llega y completa el DDC
9. Esperar un ciclo de cron (24h) y confirmar que el cobro recurrente corrió

---

## Costos estimados mensuales (USD)

| Recurso | Tier | Costo aprox |
|---|---|---|
| App Service B1 Linux | 1 vCPU / 1.75GB | $13–15 |
| PostgreSQL Flexible B1ms | 1 vCPU / 2GB + 32GB | $15–20 |
| Storage Account | < 5GB, pocas ops | $1–3 |
| Application Insights | Free tier (5GB) | $0 |
| Log Analytics | pay-as-you-go (mínimo) | $0–2 |
| Upstash Redis | Free tier | $0 |
| Bandwidth salida | < 100GB | $5–10 |
| **Total MVP** | | **~$35–50/mes** |

Escalas cuando:
- Más de 5 tenants activos → App Service B2 o S1 ($30-50/mes)
- Más de 10GB DB o queries lentas → Postgres General Purpose ($70+/mes)
- Más de 5GB logs/mes → billing de App Insights se activa

---

## Links de referencia

- [App Service Linux Node.js](https://learn.microsoft.com/azure/app-service/configure-language-nodejs)
- [PostgreSQL Flexible Server](https://learn.microsoft.com/azure/postgresql/flexible-server/)
- [Blob Storage SDK JS](https://learn.microsoft.com/javascript/api/overview/azure/storage-blob-readme)
- [Application Insights para Node](https://learn.microsoft.com/azure/azure-monitor/app/nodejs)
- [GitHub Actions OIDC a Azure](https://learn.microsoft.com/azure/developer/github/connect-from-azure)
- [Upstash Ratelimit](https://upstash.com/docs/oss/sdks/ts/ratelimit/overview)
