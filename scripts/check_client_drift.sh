#!/usr/bin/env bash
# Regenerate the OpenAPI types and fail if they differ from the committed file.
set -euo pipefail

cd "$(dirname "$0")/.."

# Start the FastAPI app, export the spec, shut it down
uv run python -c "
import json
from docproc.api.main import app
print(json.dumps(app.openapi(), indent=2))
" > openapi.json

# Regenerate types
cd frontend
npx openapi-typescript ../openapi.json -o src/api/types.ts.new 2>/dev/null

if ! diff -q src/api/types.ts src/api/types.ts.new > /dev/null 2>&1; then
    echo "ERROR: Generated TypeScript client is out of sync with the API."
    echo "Run: cd frontend && npx openapi-typescript ../openapi.json -o src/api/types.ts"
    rm src/api/types.ts.new
    exit 1
fi

rm src/api/types.ts.new
echo "OK: TypeScript client is in sync."
